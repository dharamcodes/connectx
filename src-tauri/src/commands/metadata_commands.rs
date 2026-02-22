use crate::kafka;
use crate::models::cluster_metadata::{ClusterMetadata, ClusterMode, ClusterState};
use crate::state::SharedState;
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
    ) = tokio::task::spawn_blocking(move || {
        let consumer_result: Result<BaseConsumer, _> = rd_config.create();
        if let Ok(consumer) = consumer_result {
            let mut off = 0;
            let mut ur = 0;
            let mut broker_count = 0;
            let mut groups_cnt = 0;
            let mut members_cnt = 0;

            if let Ok(metadata) = consumer.fetch_metadata(None, Duration::from_secs(5)) {
                broker_count = metadata.brokers().len() as u32;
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
                members_cnt = groups
                    .groups()
                    .iter()
                    .map(|g| g.members().len() as u32)
                    .sum();
            }

            (broker_count, off, ur, groups_cnt, members_cnt)
        } else {
            (0, 0, 0, 0, 0)
        }
    })
    .await
    .unwrap_or((0, 0, 0, 0, 0));

    let (stored_group_count, producer_count) = {
        let app_state = state.0.lock().unwrap();
        let groups = app_state
            .consumer_groups
            .get(&cluster_id)
            .map(|g| g.len())
            .unwrap_or(0) as u32;

        // Count user topics (non-internal) as a dynamic proxy for Producers
        // In Kafka protocol, there is no global "active producers" count without JMX.
        let pc = topic_count.saturating_sub(internal_topics as u32);
        (groups, pc)
    };

    Ok(ClusterMetadata {
        cluster_id: cluster_id.clone(),
        kafka_version: "3.x".to_string(),
        mode: ClusterMode::KRaft,
        controller_id: None,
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
        auto_topic_creation_enabled: true,
        unclean_leader_election_enabled: false,
        log_retention_hours: 168,
        message_format_version: "3.x".to_string(),
    })
}
