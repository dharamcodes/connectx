import React, { createContext, useContext, useState, ReactNode } from 'react';
import { invoke } from '@tauri-apps/api/core';

interface Cluster {
    id: string;
    name: string;
    bootstrap_servers: string;
    environment: string;
}

interface MetricPoint {
    timestamp: number;
    throughput: number;
    latency: number;
    errors: number;
}

interface KafkaContextType {
    activeCluster: Cluster | null;
    setActiveCluster: (cluster: Cluster | null) => void;
    metricsHistory: MetricPoint[];
}

const KafkaContext = createContext<KafkaContextType | undefined>(undefined);

export const KafkaProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [activeCluster, setActiveCluster] = useState<Cluster | null>(null);
    const [metricsHistory, setMetricsHistory] = useState<MetricPoint[]>([]);

    // Real-time Metrics Fetching
    const lastTotalMessagesRef = React.useRef<number | null>(null);
    const lastFetchTimeRef = React.useRef<number | null>(null);

    React.useEffect(() => {
        // Reset state on cluster change
        lastTotalMessagesRef.current = null;
        lastFetchTimeRef.current = null;
        setMetricsHistory([]);

        if (!activeCluster) return;

        const fetchMetrics = async () => {
            const startStr = Date.now();
            try {
                // invoke returns ClusterMetrics: { total_messages: i64, timestamp: u64 }
                const data: any = await invoke('get_cluster_metrics', { clusterId: activeCluster.id });
                const endStr = Date.now();

                const latency = endStr - startStr; // API Latency
                const now = Date.now();

                let throughput = 0;
                const currentTotal = Number(data.total_messages);

                if (lastTotalMessagesRef.current !== null && lastFetchTimeRef.current !== null) {
                    const deltaMessages = currentTotal - lastTotalMessagesRef.current;
                    const deltaTime = (now - lastFetchTimeRef.current) / 1000; // seconds
                    if (deltaTime > 0 && deltaMessages >= 0) {
                        throughput = Math.round(deltaMessages / deltaTime);
                    }
                }

                // Update Refs
                lastTotalMessagesRef.current = currentTotal;
                lastFetchTimeRef.current = now;

                setMetricsHistory(prev => {
                    const newPoint = { timestamp: now, throughput, latency, errors: 0 };
                    const newHistory = [...prev, newPoint];
                    return newHistory.slice(-100); // Keep last 100 points
                });

            } catch (error) {
                console.error('Failed to fetch metrics:', error);
                // Optionally track errors in metrics
                setMetricsHistory(prev => {
                    const newPoint = { timestamp: Date.now(), throughput: 0, latency: 0, errors: 1 };
                    return [...prev, newPoint].slice(-100);
                });
            }
        };

        // Initial fetch
        fetchMetrics();

        // Poll every 3 seconds
        const interval = setInterval(fetchMetrics, 3000);

        return () => clearInterval(interval);
    }, [activeCluster]);

    return (
        <KafkaContext.Provider value={{ activeCluster, setActiveCluster, metricsHistory }}>
            {children}
        </KafkaContext.Provider>
    );
};

export const useKafka = () => {
    const context = useContext(KafkaContext);
    if (context === undefined) {
        throw new Error('useKafka must be used within a KafkaProvider');
    }
    return context;
};
