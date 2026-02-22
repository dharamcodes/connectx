import { useState, useEffect, useCallback } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { ClusterMetadata } from '../types';

export const useClusterMetadata = (clusterId: string | undefined) => {
    const [metadata, setMetadata] = useState<ClusterMetadata | null>(null);
    const [loading, setLoading] = useState(false);

    const fetchMetadata = useCallback(async (silent: boolean = false) => {
        if (!clusterId) {
            setMetadata(null);
            return;
        }
        if (!silent) setLoading(true);
        try {
            const data: ClusterMetadata = await invoke('get_cluster_metadata', { clusterId });
            setMetadata(data);
        } catch (error) {
            console.error('Failed to fetch cluster metadata:', error);
        } finally {
            if (!silent) setLoading(false);
        }
    }, [clusterId]);

    useEffect(() => {
        if (clusterId) {
            fetchMetadata();
            const interval = setInterval(() => fetchMetadata(true), 10000);
            return () => clearInterval(interval);
        }
    }, [clusterId, fetchMetadata]);

    return {
        metadata,
        loading,
        fetchMetadata
    };
};
