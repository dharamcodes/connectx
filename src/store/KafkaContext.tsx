import React, { createContext, useContext, useState, useRef, ReactNode } from 'react';
import { invoke } from '@tauri-apps/api/core';

// ── Shared types ──────────────────────────────────────────────────────────────

interface Cluster {
    id: string;
    name: string;
    bootstrap_servers: string;
    environment: string;
    security_protocol: string;
}

interface MetricPoint {
    timestamp: number;
    throughput: number;
    latency: number;
    errors: number;
    leader_partition_count: number;
    follower_partition_count: number;
}

export interface ConsumedMessage {
    topic: string;
    offset: number;
    partition: number;
    key: string | null;
    value: string | null;
    timestamp_ms: number;
    headers: [string, string][];
}

interface ActiveConsumer {
    topics: string[];
    clusterId: string;
    groupId?: string;
    requests: { topic: string; partition: number; offset: number }[];
}

interface KafkaContextType {
    activeCluster: Cluster | null;
    setActiveCluster: (cluster: Cluster | null) => void;
    metricsHistory: MetricPoint[];
    // Consumer stream — persists across tab switches
    isConsuming: boolean;
    activeConsumer: ActiveConsumer | null;
    consumerMessages: ConsumedMessage[];
    startConsumer: (topicPartitions: { topic: string; partitions: number }[], startOffset: number, groupId?: string) => void;
    stopConsumer: () => void;
    clearMessages: () => void;
}

// ── Context ───────────────────────────────────────────────────────────────────

const KafkaContext = createContext<KafkaContextType | undefined>(undefined);

export const KafkaProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [activeCluster, setActiveCluster] = useState<Cluster | null>(null);
    const [metricsHistory, setMetricsHistory] = useState<MetricPoint[]>([]);

    // Consumer stream — lives in the provider so it outlives ConsumerView unmounts
    const [isConsuming, setIsConsuming] = useState(false);
    const [activeConsumer, setActiveConsumer] = useState<ActiveConsumer | null>(null);
    const [consumerMessages, setConsumerMessages] = useState<ConsumedMessage[]>([]);
    const consumerPollRef = useRef<ReturnType<typeof setInterval> | null>(null);

    // Metrics helpers
    const lastTotalMessagesRef = useRef<number | null>(null);
    const lastFetchTimeRef = useRef<number | null>(null);

    // ── Metrics polling ───────────────────────────────────────────────────────
    React.useEffect(() => {
        lastTotalMessagesRef.current = null;
        lastFetchTimeRef.current = null;
        setMetricsHistory([]);
        if (!activeCluster) return;

        const fetchMetrics = async () => {
            const t0 = Date.now();
            try {
                const data: any = await invoke('get_cluster_metrics', { clusterId: activeCluster.id });
                const now = Date.now();
                const latency = now - t0;
                const currentTotal = Number(data.total_messages);

                let throughput = 0;
                if (lastTotalMessagesRef.current !== null && lastFetchTimeRef.current !== null) {
                    const delta = currentTotal - lastTotalMessagesRef.current;
                    const dt = (now - lastFetchTimeRef.current) / 1000;
                    if (dt > 0 && delta >= 0) throughput = Math.round(delta / dt);
                }
                lastTotalMessagesRef.current = currentTotal;
                lastFetchTimeRef.current = now;
                setMetricsHistory(prev => [...prev, { timestamp: now, throughput, latency, errors: 0, leader_partition_count: Number(data.leader_partition_count), follower_partition_count: Number(data.follower_partition_count) }].slice(-100));
            } catch {
                setMetricsHistory(prev => [...prev, { timestamp: Date.now(), throughput: 0, latency: 0, errors: 1, leader_partition_count: 0, follower_partition_count: 0 }].slice(-100));
            }
        };

        fetchMetrics();
        const id = setInterval(fetchMetrics, 3000);
        return () => clearInterval(id);
    }, [activeCluster]);

    // ── Consumer stream ───────────────────────────────────────────────────────
    const startConsumer = (topicPartitions: { topic: string; partitions: number }[], startOffset: number, groupId?: string) => {
        if (!activeCluster) return;

        // Cancel any previously running stream
        if (consumerPollRef.current) clearInterval(consumerPollRef.current);

        setIsConsuming(true);
        const initialRequests: { topic: string, partition: number, offset: number }[] = [];
        topicPartitions.forEach(tp => {
            let numPartitions = tp.partitions || 1;
            Array.from({ length: numPartitions }).forEach((_, p) => {
                initialRequests.push({ topic: tp.topic, partition: p, offset: startOffset });
            });
        });

        setActiveConsumer({
            topics: topicPartitions.map(t => t.topic),
            clusterId: activeCluster.id,
            groupId,
            requests: initialRequests
        });
        setConsumerMessages([]);

        const clusterId = activeCluster.id;
        let runningRequests = [...initialRequests];
        let consecutiveErrors = 0;

        const poll = async () => {
            try {
                const batch = await invoke<ConsumedMessage[]>('fetch_messages', {
                    clusterId,
                    requests: runningRequests,
                    maxBytes: 65536,
                });
                consecutiveErrors = 0;
                if (batch.length > 0) {
                    setConsumerMessages(prev => [...prev, ...batch].slice(-500));

                    const latestOffsets: Record<string, number> = {};
                    batch.forEach(m => {
                        const key = `${m.topic}-${m.partition}`;
                        if (!latestOffsets[key] || m.offset > latestOffsets[key]) {
                            latestOffsets[key] = m.offset;
                        }
                    });

                    runningRequests = runningRequests.map(req => {
                        const nextOffset = latestOffsets[`${req.topic}-${req.partition}`];
                        if (nextOffset !== undefined) {
                            return { ...req, offset: nextOffset + 1 };
                        }
                        return req;
                    });

                    setActiveConsumer(prev => prev ? { ...prev, requests: runningRequests } : null);
                }
            } catch (e) {
                consecutiveErrors++;
                console.warn(`[Consumer] poll error #${consecutiveErrors}:`, e);
                // After 3 failures auto-recover to latest so we never get stuck
                if (consecutiveErrors >= 3) {
                    console.info('[Consumer] Auto-recovering to latest offset');
                    runningRequests = runningRequests.map(r => ({ ...r, offset: -2 }));
                    consecutiveErrors = 0;
                }
                // Never stop — interval keeps running regardless
            }
        };

        poll().then(() => {
            consumerPollRef.current = setInterval(poll, 2000);
        });
    };

    const stopConsumer = () => {
        if (consumerPollRef.current) clearInterval(consumerPollRef.current);
        consumerPollRef.current = null;
        setIsConsuming(false);
        setActiveConsumer(null);
    };

    const clearMessages = () => setConsumerMessages([]);

    return (
        <KafkaContext.Provider value={{
            activeCluster, setActiveCluster, metricsHistory,
            isConsuming, activeConsumer, consumerMessages,
            startConsumer, stopConsumer, clearMessages
        }}>
            {children}
        </KafkaContext.Provider>
    );
};

export const useKafka = () => {
    const ctx = useContext(KafkaContext);
    if (ctx === undefined) throw new Error('useKafka must be used within a KafkaProvider');
    return ctx;
};
