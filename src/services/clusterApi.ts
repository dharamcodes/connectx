import { invoke } from '@tauri-apps/api/core';
import { ClusterMetadata } from '../types/clusterTypes';

export const clusterApi = {
    /**
     * Fetch cluster metadata including basic info, health indicators, and configuration
     * @param clusterId - The cluster ID to fetch metadata for
     * @returns Promise containing cluster metadata
     */
    getClusterMetadata: async (clusterId: string): Promise<ClusterMetadata> => {
        return await invoke('get_cluster_metadata', { clusterId });
    },
};
