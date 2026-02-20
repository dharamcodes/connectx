use crate::kafka;
use crate::models::cluster_metadata::{ClusterMetadata, ClusterMode, ClusterState};
use crate::state::SharedState;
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

    // Count internal topics for potential exclusion
    let internal_topics = topics.iter().filter(|t| t.name.starts_with('_')).count();

    Ok(ClusterMetadata {
        cluster_id: cluster_id.clone(),
        kafka_version: "Unknown".to_string(),
        mode: ClusterMode::KRaft,
        controller_id: None,
        uptime_seconds: SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .map(|d| d.as_secs())
            .unwrap_or(0),
        broker_count: 1,
        topic_count: topic_count.saturating_sub(internal_topics as u32),
        partition_count,
        consumer_group_count: 0,

        cluster_state: ClusterState::Healthy,
        offline_partitions: 0,
        under_replicated_partitions: 0,
        active_controller_changes: 0,
        isr_shrink_events: 0,
        isr_expand_events: 0,

        default_replication_factor: 1,
        auto_topic_creation_enabled: true,
        unclean_leader_election_enabled: false,
        log_retention_hours: 168,
        message_format_version: "Unknown".to_string(),
    })
}
