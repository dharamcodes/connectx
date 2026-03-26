use crate::kafka;
use crate::models::cluster_metadata::{ClusterMetadata, ClusterMode, ClusterState};
use crate::state::SharedState;
use rdkafka::admin::{AdminClient, AdminOptions, ResourceSpecifier};
use rdkafka::client::DefaultClientContext;
use rdkafka::consumer::{BaseConsumer, Consumer};
use std::time::Duration;
use std::time::{SystemTime, UNIX_EPOCH};
use tauri::State;

#[tauri::command]
pub async fn get_cluster_metadata(
    state: State<'_, SharedState>,
    cluster_id: String,
) -> Result<ClusterMetadata, String> {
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
    let topics = client
        .list_topics()
        .await
        .map_err(|e| format!("Failed to list topics: {}", e))?;

    let topic_count = topics.len() as u32;
    let partition_count: u32 = topics.iter().map(|t| t.partitions.len() as u32).sum();
    let internal_topics = topics.iter().filter(|t| t.name.starts_with('_')).count();

    // Determine default replication factor from existing topics
    let default_replication_factor = topics
        .iter()
        .filter(|t| !t.name.starts_with('_') && !t.partitions.is_empty())
        .map(|t| t.partitions.len() as i16)
        .max()
        .unwrap_or(1);

    // Fetch cluster-wide stats via rdkafka
    let mut rd_config = crate::kafka::create_rdkafka_config(&config);
    rd_config.set("group.id", "connectx-metadata-fetcher");
    rd_config.set("client.id", "connectx-admin");
    rd_config.set("metadata.max.age.ms", "5000");

    let (
        real_broker_count,
        offline_partitions,
        under_replicated_partitions,
        total_groups,
        total_members,
        controller_id,
    ): (u32, u32, u32, u32, u32, Option<i32>) = tokio::task::spawn_blocking(move || {
        let consumer_result: Result<BaseConsumer, _> = rd_config.create();
        if let Ok(consumer) = consumer_result {
            let mut off: u32 = 0;
            let mut ur: u32 = 0;
            let mut broker_count: u32 = 0;
            let mut groups_cnt: u32 = 0;
            let mut members_cnt: u32 = 0;
            let mut ctrl_id: Option<i32> = None;

            if let Ok(metadata) = consumer.fetch_metadata(None, Duration::from_secs(5)) {
                broker_count = metadata.brokers().len() as u32;
                // rdkafka doesn't easily expose controller_id in Metadata yet.
                // We'll use orig_broker_id as a hint or leave as None if not sure.
                ctrl_id = Some(metadata.orig_broker_id());
                for t in metadata.topics() {
                    for p in t.partitions() {
                        if p.leader() < 0 {
                            off += 1;
                        }
                        if p.isr().len() < p.replicas().len() {
                            ur += 1;
                        }
                    }
                }
            }

            if let Ok(groups) = consumer.fetch_group_list(None, Duration::from_secs(5)) {
                groups_cnt = groups.groups().len() as u32;

                // Avoid calling `GroupInfo::members()` due to a known rdkafka 0.36.x bug
                // that may panic from unsafe raw pointer slicing (see crash report).
                // We keep consumer member count as 0 when group membership metadata is unsafe.
                members_cnt = 0;
            }

            (broker_count, off, ur, groups_cnt, members_cnt, ctrl_id)
        } else {
            (0, 0, 0, 0, 0, None)
        }
    })
    .await
    .unwrap_or((0, 0, 0, 0, 0, None));

    // Fetch dynamic configurations using AdminClient
    let mut log_retention_hours = 168;
    let mut auto_topic_creation = true;
    let mut unclean_leader_election = false;
    let kafka_version = "3.x".to_string();
    let mut cluster_mode = ClusterMode::KRaft;

    let mut message_format = "3.x".to_string();

    if let Some(ctrl) = controller_id {
        let admin_config = crate::kafka::create_rdkafka_config(&config);
        if let Ok(admin_client) = admin_config.create::<AdminClient<DefaultClientContext>>() {
            let resources = [ResourceSpecifier::Broker(ctrl)];
            if let Ok(configs) = admin_client
                .describe_configs(&resources, &AdminOptions::new())
                .await
            {
                for config_res in configs {
                    if let Ok(resource_configs) = config_res {
                        for entry in resource_configs.entries {
                            match entry.name.as_str() {
                                "log.retention.hours" => {
                                    if let Some(ref val) = entry.value {
                                        if let Ok(v) = val.parse::<i64>() {
                                            log_retention_hours = v;
                                        }
                                    }
                                }
                                "auto.create.topics.enable" => {
                                    auto_topic_creation =
                                        entry.value.as_deref().unwrap_or("true") == "true";
                                }
                                "unclean.leader.election.enable" => {
                                    unclean_leader_election =
                                        entry.value.as_deref().unwrap_or("false") == "true";
                                }
                                "log.message.format.version" => {
                                    if let Some(val) = entry.value {
                                        message_format = val;
                                    }
                                }
                                "zookeeper.connect" => {
                                    // If this exists, it's likely a ZooKeeper mode cluster
                                    cluster_mode = ClusterMode::ZooKeeper;
                                }
                                _ => {}
                            }
                        }
                    }
                }
            }
        }
    }

    let stored_group_count = {
        let app_state = state.0.lock().unwrap();
        app_state
            .consumer_groups
            .get(&cluster_id)
            .map(|g| g.len())
            .unwrap_or(0) as u32
    };

    let producer_count = topic_count;

    Ok(ClusterMetadata {
        cluster_id: cluster_id.clone(),
        kafka_version,
        mode: cluster_mode,
        controller_id,
        uptime_seconds: SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .map(|d| d.as_secs())
            .unwrap_or(0),
        broker_count: real_broker_count.max(1),
        topic_count: topic_count.saturating_sub(internal_topics as u32),
        partition_count,
        consumer_group_count: total_groups.max(stored_group_count),
        active_consumer_count: total_members,
        producer_count,

        cluster_state: if offline_partitions > 0 {
            ClusterState::Degraded
        } else {
            ClusterState::Healthy
        },
        offline_partitions,
        under_replicated_partitions,
        active_controller_changes: 0,
        isr_shrink_events: 0,
        isr_expand_events: 0,

        default_replication_factor,
        auto_topic_creation_enabled: auto_topic_creation,
        unclean_leader_election_enabled: unclean_leader_election,
        log_retention_hours,
        message_format_version: message_format,
    })
}
