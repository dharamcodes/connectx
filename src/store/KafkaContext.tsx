import React, { createContext, useContext, useState, useRef, ReactNode } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { useError } from '../components/ErrorBoundary';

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

interface ProducerHistoryEntry {
    id: string;
    ts: number;
    topic: string;
    partition: number;
    key: string;
    value: string;
    format: string;
    headers: { key: string; value: string }[];
    status: 'ok' | 'error';
    offset?: number;
    error?: string;
}

export type PublishMode = 'once' | 'loop' | 'interval';
export type TimeUnit = 'ms' | 's' | 'm' | 'h' | 'd';

export interface ProducerParams {
    topic: string;
    partition: number | 'auto';
    key: string | null;
    value: string;
    headers: { key: string; value: string }[];
    compression: string;
    formatIndex: number;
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
    selectedTopic: string | null;
    setSelectedTopic: (topic: string | null) => void;
    onClusterDeleted: (clusterId: string) => void;
    onTopicDeleted: (topicName: string) => void;
    // Producer/Recent History
    producerHistory: ProducerHistoryEntry[];
    addHistoryEntry: (entry: ProducerHistoryEntry) => void;
    removeHistoryEntry: (id: string) => void;
    clearProducerHistory: () => void;
    // Persisting Publisher Loop
    isPublishingLoop: boolean;
    publishMode: PublishMode;
    setPublishMode: (mode: PublishMode) => void;
    intervalValue: number;
    setIntervalValue: (val: number) => void;
    intervalUnit: TimeUnit;
    setIntervalUnit: (unit: TimeUnit) => void;
    activeProducerParams: ProducerParams | null;
    setActiveProducerParams: (params: ProducerParams | null) => void;
    togglePublishLoop: (params?: ProducerParams) => void;
    // Producer Form State (Persisting across tab changes)
    producerTopic: string;
    setProducerTopic: (topic: string) => void;
    producerPartition: string;
    setProducerPartition: (partition: string) => void;
    producerFormat: number;
    setProducerFormat: (format: number) => void;
    producerCompression: string;
    setProducerCompression: (compression: string) => void;
    producerKey: string;
    setProducerKey: (key: string) => void;
    producerValue: string;
    setProducerValue: (value: string) => void;
    producerHeaders: { key: string; value: string }[];
    setProducerHeaders: (headers: { key: string; value: string }[]) => void;
    // Consumer Form State (Persisting across tab changes)
    consumerTopic: string[];
    setConsumerTopic: (topics: string[]) => void;
    consumerOffsetType: string;
    setConsumerOffsetType: (offsetType: string) => void;
    consumerCustomOffset: string;
    setConsumerCustomOffset: (offset: string) => void;
    consumerGroupType: string;
    setConsumerGroupType: (groupType: string) => void;
    consumerCustomGroup: string;
    setConsumerCustomGroup: (group: string) => void;
}

// ── Context ───────────────────────────────────────────────────────────────────

const KafkaContext = createContext<KafkaContextType | undefined>(undefined);

export const KafkaProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const { showWarning } = useError();
    const [activeCluster, setActiveCluster] = useState<Cluster | null>(null);
    const [metricsHistory, setMetricsHistory] = useState<MetricPoint[]>([]);

    // Consumer stream — lives in the provider so it outlives ConsumerView unmounts
    const [isConsuming, setIsConsuming] = useState(false);
    const [activeConsumer, setActiveConsumer] = useState<ActiveConsumer | null>(null);
    const [consumerMessages, setConsumerMessages] = useState<ConsumedMessage[]>([]);
    const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
    const [producerHistory, setProducerHistory] = useState<ProducerHistoryEntry[]>(() => {
        try {
            return JSON.parse(localStorage.getItem('connectx_producer_history') || '[]');
        } catch {
            return [];
        }
    });
    const consumerPollRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const activeSessionRef = useRef(0);

    // ── Cleanup on window close ───────────────────────────────────────────
    React.useEffect(() => {
        const cleanup = () => {
            // Stop consumer polling
            if (consumerPollRef.current) {
                clearTimeout(consumerPollRef.current);
                consumerPollRef.current = null;
            }
            activeSessionRef.current++;
        };
        window.addEventListener('beforeunload', cleanup);
        return () => window.removeEventListener('beforeunload', cleanup);
    }, []);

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
        if (consumerPollRef.current) clearTimeout(consumerPollRef.current);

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
        const sessionId = ++activeSessionRef.current;

        const poll = async () => {
            if (sessionId !== activeSessionRef.current) return;
            try {
                const batch = await invoke<ConsumedMessage[]>('fetch_messages', {
                    clusterId,
                    requests: runningRequests,
                    maxBytes: 65536,
                });

                if (sessionId !== activeSessionRef.current) return;

                consecutiveErrors = 0;
                if (batch.length > 0) {
                    // Prepend newest messages to the top
                    // batch usually arrives in ascending order, so reverse it for newest-first
                    setConsumerMessages(prev => [...[...batch].reverse(), ...prev].slice(0, 500));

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
                if (consecutiveErrors >= 3) {
                    console.info('[Consumer] Auto-recovering to latest offset');
                    showWarning('Consumer stream encountered repeated errors. Auto-recovering to latest offset.');
                    runningRequests = runningRequests.map(r => ({ ...r, offset: -2 }));
                    consecutiveErrors = 0;
                }
            } finally {
                if (sessionId === activeSessionRef.current) {
                    consumerPollRef.current = setTimeout(poll, 2000);
                }
            }
        };

        poll(); // start immediately
    };

    const stopConsumer = () => {
        if (consumerPollRef.current) clearTimeout(consumerPollRef.current);
        consumerPollRef.current = null;
        activeSessionRef.current++; // Invalidates any in-flight polls
        setIsConsuming(false);
        setActiveConsumer(null);
    };

    const clearMessages = () => setConsumerMessages([]);

    const onClusterDeleted = (clusterId: string) => {
        if (activeCluster?.id === clusterId) {
            setActiveCluster(null);
            stopConsumer();
            clearProducerHistory();
        }
    };

    // ── Producer Form State ──────────────────────────────────────────────
    const [producerTopic, setProducerTopic] = useState('');
    const [producerPartition, setProducerPartition] = useState('auto');
    const [producerFormat, setProducerFormat] = useState(0);
    const [producerCompression, setProducerCompression] = useState('none');
    const [producerKey, setProducerKey] = useState('');
    const [producerValue, setProducerValue] = useState('');
    const [producerHeaders, setProducerHeaders] = useState<{ key: string; value: string }[]>([]);

    const onTopicDeleted = (topicName: string) => {
        if (selectedTopic === topicName) {
            setSelectedTopic(null);
        }
        setConsumerMessages(prev => prev.filter(m => m.topic !== topicName));

        // Also clear producer history for this topic
        setProducerHistory(prev => {
            const filtered = prev.filter(h => h.topic !== topicName);
            localStorage.setItem('connectx_producer_history', JSON.stringify(filtered.slice(0, 100)));
            return filtered;
        });

        if (activeConsumer?.topics.includes(topicName)) {
            stopConsumer();
        }
    };

    // ── Consumer Form State ──────────────────────────────────────────────
    const [consumerTopic, setConsumerTopic] = useState<string[]>([]);
    const [consumerOffsetType, setConsumerOffsetType] = useState<string>('latest');
    const [consumerCustomOffset, setConsumerCustomOffset] = useState('');
    const [consumerGroupType, setConsumerGroupType] = useState<string>('');
    const [consumerCustomGroup, setConsumerCustomGroup] = useState('');

    const historyBatchRef = useRef<ProducerHistoryEntry[]>([]);
    const historyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const addHistoryEntry = (entry: ProducerHistoryEntry) => {
        // If we're publishing rapidly, we should batch these updates to the UI
        historyBatchRef.current.unshift(entry);

        if (historyTimerRef.current) return;

        historyTimerRef.current = setTimeout(() => {
            setProducerHistory(prev => {
                const next = [...historyBatchRef.current, ...prev].slice(0, 100);
                // Only save to localStorage occasionally or when batch size is small
                if (historyBatchRef.current.length < 5) {
                    localStorage.setItem('connectx_producer_history', JSON.stringify(next));
                }
                historyBatchRef.current = [];
                return next;
            });
            historyTimerRef.current = null;
        }, 500); // UI updates at most 2 times per second
    };

    const removeHistoryEntry = (id: string) => {
        setProducerHistory(prev => {
            const next = prev.filter(h => h.id !== id);
            localStorage.setItem('connectx_producer_history', JSON.stringify(next));
            return next;
        });
    };

    const clearProducerHistory = () => {
        setProducerHistory([]);
        localStorage.removeItem('connectx_producer_history');
    };

    // ── Persistent Publisher Loop ──────────────────────────────────────────
    const [isPublishingLoop, setIsPublishingLoop] = useState(false);
    const [publishMode, setPublishMode] = useState<PublishMode>('once');
    const [intervalValue, setIntervalValue] = useState<number>(1);
    const [intervalUnit, setIntervalUnit] = useState<TimeUnit>('s');
    const [activeProducerParams, setActiveProducerParams] = useState<ProducerParams | null>(null);

    const togglePublishLoop = (params?: ProducerParams) => {
        if (!isPublishingLoop && params) {
            setActiveProducerParams(params);
            setIsPublishingLoop(true);
        } else {
            setIsPublishingLoop(false);
        }
    };

    const runProduceStep = async (params: ProducerParams) => {
        if (!activeCluster) return;
        const FORMATS = ['String', 'JSON', 'Binary (Base64)'];
        try {
            const actualPartition = params.partition === 'auto' ? null : params.partition;
            const result: any = await invoke('produce_message', {
                clusterId: activeCluster.id,
                topic: params.topic,
                partition: actualPartition,
                key: params.key,
                value: params.value,
                headers: params.headers,
                compression: params.compression,
            });

            addHistoryEntry({
                id: crypto.randomUUID(),
                ts: Date.now(),
                topic: params.topic,
                partition: result.partition,
                key: params.key || '',
                value: params.value,
                format: FORMATS[params.formatIndex],
                headers: [...params.headers],
                status: 'ok',
                offset: result.offset,
            });
        } catch (error) {
            addHistoryEntry({
                id: crypto.randomUUID(),
                ts: Date.now(),
                topic: params.topic,
                partition: typeof params.partition === 'number' ? params.partition : 0,
                key: params.key || '',
                value: params.value,
                format: FORMATS[params.formatIndex],
                headers: [...params.headers],
                status: 'error',
                error: String(error),
            });
        }
    };

    React.useEffect(() => {
        if (!isPublishingLoop || !activeProducerParams || publishMode === 'once') return;

        const getDelayMs = () => {
            if (publishMode === 'loop') return 100; // Small delay for "keep" to avoid blocking JS
            const units: Record<TimeUnit, number> = { ms: 1, s: 1000, m: 60000, h: 3600000, d: 86400000 };
            return intervalValue * units[intervalUnit];
        };

        const timer = setInterval(() => {
            runProduceStep(activeProducerParams);
        }, getDelayMs());

        return () => clearInterval(timer);
    }, [isPublishingLoop, publishMode, intervalValue, intervalUnit, activeProducerParams, activeCluster]);

    const contextValue = React.useMemo(() => ({
        activeCluster, setActiveCluster, metricsHistory,
        isConsuming, activeConsumer, consumerMessages,
        startConsumer, stopConsumer, clearMessages,
        selectedTopic, setSelectedTopic,
        onClusterDeleted, onTopicDeleted,
        producerHistory, addHistoryEntry, removeHistoryEntry, clearProducerHistory,
        isPublishingLoop, publishMode, setPublishMode,
        intervalValue, setIntervalValue, intervalUnit, setIntervalUnit,
        activeProducerParams, setActiveProducerParams, togglePublishLoop,
        producerTopic, setProducerTopic,
        producerPartition, setProducerPartition,
        producerFormat, setProducerFormat,
        producerCompression, setProducerCompression,
        producerKey, setProducerKey,
        producerValue, setProducerValue,
        producerHeaders, setProducerHeaders,
        consumerTopic, setConsumerTopic,
        consumerOffsetType, setConsumerOffsetType,
        consumerCustomOffset, setConsumerCustomOffset,
        consumerGroupType, setConsumerGroupType,
        consumerCustomGroup, setConsumerCustomGroup
    }), [
        activeCluster, metricsHistory,
        isConsuming, activeConsumer, consumerMessages,
        selectedTopic,
        producerHistory,
        isPublishingLoop, publishMode,
        intervalValue, intervalUnit,
        activeProducerParams,
        producerTopic,
        producerPartition,
        producerFormat,
        producerCompression,
        producerKey,
        producerValue,
        producerHeaders,
        consumerTopic,
        consumerOffsetType,
        consumerCustomOffset,
        consumerGroupType,
        consumerCustomGroup
    ]);

    return (
        <KafkaContext.Provider value={contextValue}>
            {children}
        </KafkaContext.Provider>
    );
};

export const useKafka = () => {
    const ctx = useContext(KafkaContext);
    if (ctx === undefined) throw new Error('useKafka must be used within a KafkaProvider');
    return ctx;
};
