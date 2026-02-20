use crate::kafka;
use crate::state::SharedState;
use serde::Serialize;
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
    let mut leader_partitions = 0i32;
    let mut total_partitions = 0i32;

    for topic in topics {
        let topic_name = topic.name.clone();
        // Skip internal topics
        if topic_name.starts_with('_') {
            continue;
        }
        for partition in topic.partitions {
            total_partitions += 1;
            let partition_client = client
                .partition_client(topic_name.clone(), partition, rskafka::client::partition::UnknownTopicHandling::Retry)
                .await
                .map_err(|e| format!("Failed to create partition client: {}", e))?;

            tasks.push(async move { 
                partition_client.get_offset(rskafka::client::partition::OffsetAt::Latest).await
            });
        }
    }

    let results = futures::future::join_all(tasks).await;

    let mut total_messages = 0i64;
    for result in results {
        if let Ok(latest_offset) = result {
            total_messages += latest_offset;
            if latest_offset > 0 {
                leader_partitions += 1;
            }
        }
    }

    let timestamp = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .expect("Time went backwards")
        .as_millis() as u64;

    Ok(ClusterMetrics {
        total_messages,
        active_controller_count: 1,
        offline_partition_count: 0,
        timestamp,
        leader_partition_count: leader_partitions,
        follower_partition_count: total_partitions - leader_partitions,
    })
}
