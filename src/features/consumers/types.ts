export interface ConsumerGroup {
    id: string;
    state: string;
    members: number;
    topics: string[];
    total_lag: number;
    coordinator_id: number;
    protocol: string;
}

export interface ConsumerTopic {
    name: string;
    partitions: number;
}

export const STATE_COLORS: Record<string, string> = {
    Stable: '#10B981',
    Empty: '#6B7280',
    Rebalancing: '#F59E0B',
    Dead: '#EF4444',
    PreparingRebalance: '#F59E0B',
};
