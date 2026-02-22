export interface ClusterMetadata {
    cluster_id: string;
    kafka_version: string;
    mode: 'ZooKeeper' | 'KRaft';
    controller_id: number | null;
    uptime_seconds: number;
    broker_count: number;
    topic_count: number;
    partition_count: number;
    consumer_group_count: number;
    active_consumer_count: number;
    producer_count: number;

    cluster_state: 'Healthy' | 'Degraded' | 'Critical';
    offline_partitions: number;
    under_replicated_partitions: number;
    active_controller_changes: number;
    isr_shrink_events: number;
    isr_expand_events: number;

    default_replication_factor: number;
    auto_topic_creation_enabled: boolean;
    unclean_leader_election_enabled: boolean;
    log_retention_hours: number;
    message_format_version: string;
}
