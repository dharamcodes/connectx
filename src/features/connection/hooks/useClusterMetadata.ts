import { useState, useEffect, useCallback } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { ClusterMetadata } from '../types';

export const useClusterMetadata = (clusterId: string | undefined) => {
    const [metadata, setMetadata] = useState<ClusterMetadata | null>(null);
    const [loading, setLoading] = useState(false);

    const fetchMetadata = useCallback(async () => {
        if (!clusterId) {
            setMetadata(null);
            return;
        }
        setLoading(true);
        try {
            const data: ClusterMetadata = await invoke('get_cluster_metadata', { clusterId });
            setMetadata(data);
        } catch (error) {
            console.error('Failed to fetch cluster metadata:', error);
        } finally {
            setLoading(false);
        }
    }, [clusterId]);

    useEffect(() => {
        if (clusterId) fetchMetadata();
    }, [clusterId, fetchMetadata]);

    return {
        metadata,
        loading,
        fetchMetadata
    };
};
