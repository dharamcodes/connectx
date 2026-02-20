import { useState, useEffect, useCallback } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { Cluster } from '../types';

export const useClusters = () => {
    const [clusters, setClusters] = useState<Cluster[]>([]);
    const [loading, setLoading] = useState(false);
    const [connectingId, setConnectingId] = useState<string | null>(null);

    const loadClusters = useCallback(async () => {
        setLoading(true);
        try {
            const result: Cluster[] = await invoke('get_clusters');
            setClusters(result);
        } catch (error) {
            console.error('Failed to load clusters:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadClusters();
    }, [loadClusters]);

    const connectCluster = async (id: string) => {
        setConnectingId(id);
        try {
            await invoke('connect_cluster', { id });
            return true;
        } catch (error) {
            console.error('Connection failed:', error);
            throw error;
        } finally {
            setConnectingId(null);
        }
    };

    const deleteCluster = async (id: string) => {
        try {
            await invoke('delete_cluster', { id });
            await loadClusters();
            return true;
        } catch (error) {
            console.error('Failed to delete cluster:', error);
            throw error;
        }
    };

    const saveCluster = async (config: Cluster, isEdit: boolean) => {
        try {
            if (isEdit) {
                await invoke('edit_cluster', { config });
            } else {
                await invoke('add_cluster', { config });
            }
            await loadClusters();
            return true;
        } catch (error) {
            console.error('Failed to save cluster:', error);
            throw error;
        }
    };

    return {
        clusters,
        loading,
        connectingId,
        loadClusters,
        connectCluster,
        deleteCluster,
        saveCluster
    };
};
