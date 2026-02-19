use crate::kafka;
use crate::state::SharedState;
use rskafka::client::partition::{OffsetAt, UnknownTopicHandling};
use serde::Serialize;
use std::time::{SystemTime, UNIX_EPOCH};
use tauri::State;

#[derive(Serialize)]
pub struct ClusterMetrics {
    pub total_messages: i64,
    pub active_controller_count: i32, // placeholder
    pub offline_partition_count: i32, // placeholder
    pub timestamp: u64,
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

    // We only care about total messages for now (High Reliability is hard to calculate quickly)
    // To get total messages, we sum the High Watermark of all partitions.

    // Naive approach: sequential fetch.
    // Better approach: spawn tasks.

    let mut tasks = Vec::new();

    for topic in topics {
        let topic_name = topic.name.clone();
        for partition in topic.partitions {
            let partition_client = client
                .partition_client(topic_name.clone(), partition, UnknownTopicHandling::Retry)
                .await
                .map_err(|e| format!("Failed to create partition client: {}", e))?;

            tasks.push(async move { partition_client.get_offset(OffsetAt::Latest).await });
        }
    }

    // Wait for all offset fetches
    let results = futures::future::join_all(tasks).await;

    let mut total_messages = 0;
    for res in results {
        if let Ok(offset) = res {
            total_messages += offset;
        }
        // If error, we just ignore it for the sum (treat as 0 or transient failure)
    }

    let start = SystemTime::now();
    let timestamp = start
        .duration_since(UNIX_EPOCH)
        .expect("Time went backwards")
        .as_millis() as u64;

    Ok(ClusterMetrics {
        total_messages,
        active_controller_count: 1,
        offline_partition_count: 0,
        timestamp,
    })
}
