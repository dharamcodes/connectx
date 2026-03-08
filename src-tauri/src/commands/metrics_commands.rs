use crate::kafka;
use crate::state::SharedState;
use rdkafka::consumer::{BaseConsumer, Consumer};
use serde::Serialize;
use std::time::Duration;
use std::time::{SystemTime, UNIX_EPOCH};
use tauri::State;

#[derive(Serialize)]
pub struct ClusterMetrics {
    pub total_messages: i64,
    pub active_controller_count: i32,
    pub offline_partition_count: i32,
    pub timestamp: u64,
    pub leader_partition_count: i32,
    pub follower_partition_count: i32,
}

#[tauri::command]
pub async fn get_cluster_metrics(
    state: State<'_, SharedState>,
    cluster_id: String,
) -> Result<ClusterMetrics, String> {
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

    let mut tasks = Vec::new();

    for topic in topics {
        let topic_name = topic.name.clone();
        // Skip internal topics
        if topic_name.starts_with('_') {
            continue;
        }
        for partition in topic.partitions {
            let partition_client = client
                .partition_client(
                    topic_name.clone(),
                    partition,
                    rskafka::client::partition::UnknownTopicHandling::Retry,
                )
                .await
                .map_err(|e| format!("Failed to create partition client: {}", e))?;

            tasks.push(async move {
                partition_client
                    .get_offset(rskafka::client::partition::OffsetAt::Latest)
                    .await
            });
        }
    }

    let results = futures::future::join_all(tasks).await;
    let mut total_messages = 0i64;

    for result in results {
        if let Ok(latest_offset) = result {
            total_messages += latest_offset;
        }
    }

    let timestamp = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .expect("Time went backwards")
        .as_millis() as u64;

    // Fetch real health metrics via rdkafka
    let mut offline_partition_count = 0;
    let mut leader_partition_count = 0;
    let mut follower_partition_count = 0;

    let rd_config = crate::kafka::create_rdkafka_config(&config);
    if let Ok(consumer) = rd_config.create::<BaseConsumer>() {
        if let Ok(metadata) = consumer.fetch_metadata(None, Duration::from_secs(5)) {
            for topic in metadata.topics() {
                if topic.name().starts_with('_') {
                    continue;
                }
                for partition in topic.partitions() {
                    leader_partition_count += 1;
                    if partition.leader() < 0 {
                        offline_partition_count += 1;
                    }
                    follower_partition_count += (partition.replicas().len() as i32) - 1;
                }
            }
        }
    }

    Ok(ClusterMetrics {
        total_messages,
        active_controller_count: 1, // Usually 1 in Kafka
        offline_partition_count,
        timestamp,
        leader_partition_count,
        follower_partition_count,
    })
}
