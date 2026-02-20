export interface Topic {
    name: string;
    partitions: number;
    replication_factor?: number;
    cleanup_policy: string;
    retention_ms: number;
    is_internal: boolean;
    size_bytes: number;
    status: string;
    created_at: number;
    updated_at: number;
    created_by: string;

    // Detailed metadata
    min_isr: number;
    segment_size: number;
    compression_type: string;
    message_timestamp_type: string;
    partitions_list: Partition[];

    // Metrics
    messages_in_sec: number;
    messages_out_sec: number;
    bytes_in_sec: number;
    bytes_out_sec: number;
}

export interface Partition {
    id: number;
    leader: number;
    replicas: number[];
    isr: number[];
    offline_replicas: number[];
    high_watermark: number;
    log_end_offset: number;
    size_bytes: number;
}

export interface ConfigEntry {
    name: string;
    value: string;
    source: string;
    is_sensitive: boolean;
    is_read_only?: boolean;
}

export interface TopicListProps {
    paginated?: boolean;
    defaultPageSize?: number;
    refreshTrigger?: number;
    onTopicChange?: () => void;
}

export const CONFIG_GROUPS = {
    general: [
        { key: 'cleanup.policy', label: 'Cleanup Policy', placeholder: 'delete or compact', type: 'select', options: ['delete', 'compact'] },
        { key: 'compression.type', label: 'Compression Type', placeholder: 'producer, lz4, gzip, snappy, zstd, uncompressed', type: 'select', options: ['producer', 'uncompressed', 'gzip', 'snappy', 'lz4', 'zstd'] },
    ],
    retention: [
        { key: 'retention.ms', label: 'Retention Time (ms)', placeholder: '604800000 (7 days)', type: 'number' },
        { key: 'retention.bytes', label: 'Retention Bytes', placeholder: '-1 (infinite)', type: 'number' },
        { key: 'delete.retention.ms', label: 'Delete Retention (ms)', placeholder: '86400000 (1 day)', type: 'number' },
        { key: 'segment.ms', label: 'Segment Time (ms)', placeholder: '604800000 (7 days)', type: 'number' },
    ],
    performance: [
        { key: 'max.message.bytes', label: 'Max Message Bytes', placeholder: '1048588', type: 'number' },
        { key: 'min.insync.replicas', label: 'Min In-Sync Replicas', placeholder: '1', type: 'number' },
        { key: 'unclean.leader.election.enable', label: 'Unclean Leader Election', placeholder: 'false', type: 'boolean' },
    ]
};
