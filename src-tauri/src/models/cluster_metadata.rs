use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct ClusterMetadata {
    // Basic cluster info
    pub cluster_id: String,
    pub kafka_version: String,
    pub mode: ClusterMode,
    pub controller_id: Option<i32>,
    pub uptime_seconds: u64,
    pub broker_count: u32,
    pub topic_count: u32,
    pub partition_count: u32,
    pub consumer_group_count: u32,
    pub active_consumer_count: u32, // Total number of members across all groups
    pub producer_count: u32,

    // Health indicators
    pub cluster_state: ClusterState,
    pub offline_partitions: u32,
    pub under_replicated_partitions: u32,
    pub active_controller_changes: u32,
    pub isr_shrink_events: u32,
    pub isr_expand_events: u32,

    // Configuration
    pub default_replication_factor: i16,
    pub auto_topic_creation_enabled: bool,
    pub unclean_leader_election_enabled: bool,
    pub log_retention_hours: i64,
    pub message_format_version: String,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub enum ClusterMode {
    ZooKeeper,
    KRaft,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub enum ClusterState {
    Healthy,
    Degraded,
    Critical,
}
