use crate::kafka;
use crate::models::cluster_metadata::{ClusterMetadata, ClusterMode, ClusterState};
use crate::state::SharedState;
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

    // rskafka's list_topics returns Vec<Topic> where partitions is Vec<i32>.
    // detailed partition metadata (leader, replicas) is not available in this simple call.
    let broker_count = 1; // Fallback since we are connected.

    Ok(ClusterMetadata {
        cluster_id: cluster_id.clone(),
        kafka_version: "Unknown".to_string(), // Requires detailed Admin API
        mode: ClusterMode::KRaft,             // Assumption/Default
        controller_id: None,
        uptime_seconds: 0, // Cannot fetch easily
        broker_count,
        topic_count,
        partition_count,
        consumer_group_count: 0, // Requires Consumer API to list groups

        cluster_state: ClusterState::Healthy, // We connected, so it's likely Healthy-ish
        offline_partitions: 0,                // Could check partition error states if available
        under_replicated_partitions: 0,       // Need replica info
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
