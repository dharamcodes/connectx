import { useState, useEffect, useCallback } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { Cluster } from '../../clusters/types';

export const useDashboard = (activeCluster: Cluster | null, setActiveCluster: (c: Cluster | null) => void) => {
    const [lastRefresh, setLastRefresh] = useState(new Date());
    const [clusters, setClusters] = useState<Cluster[]>([]);
    const [isConnectOpen, setIsConnectOpen] = useState(false);
    const [selectedBrokerId, setSelectedBrokerId] = useState<string>('');

    useEffect(() => {
        if (activeCluster) {
            setSelectedBrokerId(activeCluster.id);
        }
    }, [activeCluster]);

    useEffect(() => {
        const interval = setInterval(() => {
            setLastRefresh(new Date());
        }, 30000);
        return () => clearInterval(interval);
    }, []);

    const fetchClusters = useCallback(async () => {
        try {
            const list = await invoke('get_clusters') as Cluster[];
            setClusters(list);
        } catch (error) {
            console.error('Failed to fetch clusters:', error);
        }
    }, []);

    const handleOpenConnect = () => {
        fetchClusters();
        setIsConnectOpen(true);
    };

    const handleConnectClick = () => {
        const broker = clusters.find(c => c.id === selectedBrokerId);
        if (broker) {
            setActiveCluster(broker);
            setLastRefresh(new Date());
            setIsConnectOpen(false);
            return true;
        }
        return false;
    };

    const handleDisconnect = () => {
        setActiveCluster(null);
        setSelectedBrokerId('');
        setIsConnectOpen(false);
    };

    const refresh = () => setLastRefresh(new Date());

    return {
        lastRefresh,
        clusters,
        isConnectOpen,
        setIsConnectOpen,
        selectedBrokerId,
        setSelectedBrokerId,
        handleOpenConnect,
        handleConnectClick,
        handleDisconnect,
        refresh
    };
};
