use crate::kafka;
use crate::state::{save_state, SharedState};
use rdkafka::consumer::{BaseConsumer, Consumer};
use rskafka::client::partition::{OffsetAt, UnknownTopicHandling};
use serde::{Deserialize, Serialize};
use std::time::Duration;
use tauri::{command, State};

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct ConsumerGroup {
    pub id: String,
    pub state: String,
    pub members: u32,
    pub topics: Vec<String>,
    pub total_lag: i64,
    pub coordinator_id: i32,
    pub protocol: String,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct ConsumedMessage {
    pub topic: String,
    pub offset: i64,
    pub partition: i32,
    pub key: Option<String>,
    pub value: String,
    pub timestamp_ms: i64,
    pub headers: Vec<(String, String)>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct TopicPartitionInfo {
    pub partition: i32,
    pub high_watermark: i64,
    pub low_watermark: i64,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct TopicStats {
    pub name: String,
    pub partitions: i32,
    pub total_messages: i64,
    pub consumer_groups: i32,
}

/// Returns consumer group list — only user-created groups from persistent state.
#[command]
pub async fn get_consumer_groups(
    state: State<'_, SharedState>,
    cluster_id: String,
) -> Result<Vec<ConsumerGroup>, String> {
    let config = {
        let app_state = state.0.lock().unwrap();
        app_state
            .clusters
            .iter()
            .find(|c| c.id == cluster_id)
            .cloned()
            .ok_or_else(|| "Cluster not found".to_string())?
    };

    let mut rd_config = kafka::create_rdkafka_config(&config);
    rd_config.set("group.id", "connectx-group-explorer");

    let real_groups = tokio::task::spawn_blocking(move || {
        let consumer: BaseConsumer = rd_config.create().ok()?;
        let list = consumer
            .fetch_group_list(None, Duration::from_secs(5))
            .ok()?;

        Some(
            list.groups()
                .iter()
                .map(|g| ConsumerGroup {
                    id: g.name().to_string(),
                    state: g.state().to_string(),
                    members: g.members().len() as u32,
                    topics: vec![], // Detailed topic info requires per-group describe
                    total_lag: 0,
                    coordinator_id: 0,
                    protocol: g.protocol_type().to_string(),
                })
                .collect::<Vec<ConsumerGroup>>(),
        )
    })
    .await
    .unwrap_or(None);

    let stored_groups = {
        let app_state = state.0.lock().unwrap();
        app_state
            .consumer_groups
            .get(&cluster_id)
            .cloned()
            .unwrap_or_default()
    };

    let mut all_groups = real_groups.unwrap_or_default();

    // Merge stored groups that might not be active in the cluster yet
    for sg in stored_groups {
        if !all_groups.iter().any(|g| g.id == sg.id) {
            all_groups.push(ConsumerGroup {
                id: sg.id,
                state: "Created".to_string(),
                members: 0,
                topics: sg.topics,
                total_lag: 0,
                coordinator_id: 0,
                protocol: sg.protocol,
            });
        }
    }

    Ok(all_groups)
}

#[derive(Deserialize)]
pub struct FetchRequest {
    topic: String,
    partition: i32,
    offset: i64,
}

#[command]
pub async fn fetch_messages(
    state: State<'_, SharedState>,
    cluster_id: String,
    requests: Vec<FetchRequest>,
    max_bytes: i32,
) -> Result<Vec<ConsumedMessage>, String> {
    let config = {
        let state = state.0.lock().unwrap();
        state
            .clusters
            .iter()
            .find(|c| c.id == cluster_id)
            .cloned()
            .ok_or_else(|| "Cluster not found".to_string())?
    };

    println!("fetch_messages called with {} requests", requests.len());
    for r in &requests {
        println!(
            " - topic: {}, partition: {}, offset: {}",
            r.topic, r.partition, r.offset
        );
    }

    let client = kafka::create_client(&config).await?;
    let mut all_messages = Vec::new();

    for req in requests {
        let pc = match client
            .partition_client(&req.topic, req.partition, UnknownTopicHandling::Error)
            .await
        {
            Ok(p) => p,
            Err(e) => {
                println!(
                    "Partition client error for {} [{}]: {}",
                    req.topic, req.partition, e
                );
                continue;
            }
        };

        let earliest = pc.get_offset(OffsetAt::Earliest).await.unwrap_or(0);
        let mut latest = pc.get_offset(OffsetAt::Latest).await.unwrap_or(0);

        // Safety fallback against strange broker states
        if latest < earliest {
            latest = earliest;
        }

        let start_offset = match req.offset {
            -1 => earliest,
            -2 => (latest - 10).max(earliest),
            o => o.clamp(earliest, latest),
        };

        let (records, _hw) = match pc.fetch_records(start_offset, 1..max_bytes, 200).await {
            Ok(res) => res,
            Err(e) => {
                println!("Fetch error for {} [{}]: {}", req.topic, req.partition, e);
                continue;
            }
        };

        for r in records {
            let key = r
                .record
                .key
                .as_ref()
                .map(|k| String::from_utf8_lossy(k).to_string());
            let value = r.record.value.as_ref().map_or_else(
                || "<null>".to_string(),
                |v| String::from_utf8_lossy(v).to_string(),
            );
            let headers = r
                .record
                .headers
                .into_iter()
                .map(|(k, v)| (k, String::from_utf8_lossy(&v).to_string()))
                .collect();
            all_messages.push(ConsumedMessage {
                topic: req.topic.clone(),
                offset: r.offset,
                partition: req.partition,
                key,
                value,
                timestamp_ms: r.record.timestamp.timestamp_millis(),
                headers,
            });
        }
    }

    Ok(all_messages)
}

/// Get partition watermark offsets for a topic.
#[command]
pub async fn get_topic_offsets(
    state: State<'_, SharedState>,
    cluster_id: String,
    topic: String,
    partitions: Vec<i32>,
) -> Result<Vec<TopicPartitionInfo>, String> {
    let config = {
        let state = state.0.lock().unwrap();
        state
            .clusters
            .iter()
            .find(|c| c.id == cluster_id)
            .cloned()
            .ok_or_else(|| "Cluster not found".to_string())?
    };

    let client = kafka::create_client(&config).await?;
    let mut result = Vec::new();

    for p in partitions {
        let pc = client
            .partition_client(&topic, p, UnknownTopicHandling::Error)
            .await
            .map_err(|e| format!("Partition {} error: {}", p, e))?;

        let earliest = pc.get_offset(OffsetAt::Earliest).await.unwrap_or(0);
        let latest = pc.get_offset(OffsetAt::Latest).await.unwrap_or(0);

        result.push(TopicPartitionInfo {
            partition: p,
            high_watermark: latest,
            low_watermark: earliest,
        });
    }

    Ok(result)
}

/// Create a new consumer group and persist it in state.
#[command]
pub async fn create_consumer_group(
    state: State<'_, SharedState>,
    cluster_id: String,
    group_id: String,
    topics: Vec<String>,
    protocol: String,
) -> Result<ConsumerGroup, String> {
    if group_id.trim().is_empty() {
        return Err("Group ID cannot be empty".to_string());
    }

    // Store in state
    {
        let mut app_state = state.0.lock().unwrap();
        let groups = app_state
            .consumer_groups
            .entry(cluster_id)
            .or_insert_with(Vec::new);

        // Prevent duplicates
        if groups.iter().any(|g| g.id == group_id) {
            return Err(format!("Group '{}' already exists", group_id));
        }

        groups.push(crate::models::cluster::StoredConsumerGroup {
            id: group_id.clone(),
            topics: topics.clone(),
            protocol: protocol.clone(),
        });

        save_state(&app_state).map_err(|e| format!("Failed to save: {}", e))?;
    }

    Ok(ConsumerGroup {
        id: group_id,
        state: "Empty".to_string(),
        members: 0,
        topics,
        total_lag: 0,
        coordinator_id: 1,
        protocol,
    })
}

/// Delete a consumer group from both Kafka and internal state.
#[command]
pub async fn delete_consumer_group(
    state: State<'_, SharedState>,
    cluster_id: String,
    group_id: String,
) -> Result<(), String> {
    println!(
        "Backend: Attempting to delete group '{}' from cluster '{}' and Kafka",
        group_id, cluster_id
    );

    // 1. Get cluster config
    let config = {
        let app_state = state.0.lock().unwrap();
        app_state
            .clusters
            .iter()
            .find(|c| c.id == cluster_id)
            .cloned()
            .ok_or_else(|| "Cluster not found".to_string())?
    };

    // 2. Attempt to delete from Kafka using rdkafka AdminClient
    let rd_config = crate::kafka::create_rdkafka_config(&config);
    let admin: rdkafka::admin::AdminClient<rdkafka::client::DefaultClientContext> = rd_config
        .create()
        .map_err(|e| format!("Failed to create admin client: {}", e))?;

    match admin
        .delete_groups(&[&group_id], &rdkafka::admin::AdminOptions::new())
        .await
    {
        Ok(results) => {
            for result in results {
                match result {
                    Ok(_) => println!(
                        "Backend: Successfully deleted group '{}' from Kafka",
                        group_id
                    ),
                    Err((name, err)) => {
                        // If it doesn't exist in Kafka, we still want to remove it from our internal store
                        let err_str = format!("{:?}", err);
                        if err_str.contains("UnknownMember")
                            || err_str.contains("GroupIdNotFound")
                            || err_str.contains("UnknownGroupName")
                        {
                            println!("Backend: Group '{}' not found in Kafka, proceeding to remove from store", name);
                        } else {
                            return Err(format!("Kafka error deleting group {}: {:?}", name, err));
                        }
                    }
                }
            }
        }
        Err(e) => {
            println!(
                "Backend: Admin request failed: {}. Proceeding with local removal anyway.",
                e
            );
        }
    }

    // 3. Remove from internal store
    let mut app_state = state.0.lock().unwrap();
    if let Some(groups) = app_state.consumer_groups.get_mut(&cluster_id) {
        let initial_len = groups.len();
        groups.retain(|g| g.id != group_id);
        if groups.len() < initial_len {
            println!(
                "Backend: Group '{}' removed from persistent store.",
                group_id
            );
            save_state(&app_state).map_err(|e| format!("Failed to save: {}", e))?;
        }
    }

    Ok(())
}

/// Get topic stats with real message counts from Kafka watermarks.
#[command]
pub async fn get_topic_stats(
    state: State<'_, SharedState>,
    cluster_id: String,
) -> Result<Vec<TopicStats>, String> {
    let (config, stored_groups) = {
        let app_state = state.0.lock().unwrap();
        let cfg = app_state
            .clusters
            .iter()
            .find(|c| c.id == cluster_id)
            .cloned()
            .ok_or_else(|| "Cluster not found".to_string())?;
        let groups = app_state
            .consumer_groups
            .get(&cluster_id)
            .cloned()
            .unwrap_or_default();
        (cfg, groups)
    };

    let client = kafka::create_client(&config).await?;
    let topics = client
        .list_topics()
        .await
        .map_err(|e| format!("Failed to list topics: {}", e))?;

    // Build groups-per-topic map from stored groups only
    let mut topic_group_count: std::collections::HashMap<
        String,
        std::collections::HashSet<String>,
    > = std::collections::HashMap::new();
    for sg in &stored_groups {
        for t in &sg.topics {
            topic_group_count
                .entry(t.clone())
                .or_default()
                .insert(sg.id.clone());
        }
    }

    let mut result = Vec::new();
    for t in &topics {
        if t.name.starts_with('_') {
            continue;
        }
        let partition_count = t.partitions.len() as i32;

        // Fetch real watermark offsets to compute total messages
        let mut total_messages: i64 = 0;
        for p in 0..partition_count {
            match client
                .partition_client(&t.name, p, UnknownTopicHandling::Retry)
                .await
            {
                Ok(pc) => {
                    let earliest = match pc.get_offset(OffsetAt::Earliest).await {
                        Ok(o) => o,
                        Err(e) => {
                            let _ = std::fs::OpenOptions::new()
                                .create(true)
                                .append(true)
                                .open("/tmp/connectx_offsets.log")
                                .map(|mut f| {
                                    std::io::Write::write_fmt(
                                        &mut f,
                                        format_args!("Earliest Err {} [{}]: {}\n", t.name, p, e),
                                    )
                                });
                            0
                        }
                    };
                    let latest = match pc.get_offset(OffsetAt::Latest).await {
                        Ok(o) => o,
                        Err(e) => {
                            let _ = std::fs::OpenOptions::new()
                                .create(true)
                                .append(true)
                                .open("/tmp/connectx_offsets.log")
                                .map(|mut f| {
                                    std::io::Write::write_fmt(
                                        &mut f,
                                        format_args!("Latest Err {} [{}]: {}\n", t.name, p, e),
                                    )
                                });
                            0
                        }
                    };
                    total_messages += (latest - earliest).max(0);
                }
                Err(e) => {
                    println!(
                        "Failed to get partition client for {} [{}]: {}",
                        t.name, p, e
                    );
                }
            }
        }

        let groups_count = topic_group_count
            .get(&t.name)
            .map(|s| s.len() as i32)
            .unwrap_or(0);

        result.push(TopicStats {
            name: t.name.clone(),
            partitions: partition_count,
            total_messages,
            consumer_groups: groups_count,
        });
    }

    Ok(result)
}
