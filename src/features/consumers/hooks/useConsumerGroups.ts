import { useState, useEffect, useCallback, useRef } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { ConsumerGroup } from '../types';

export const useConsumerGroups = (activeClusterId: string | undefined) => {
    const [groups, setGroups] = useState<ConsumerGroup[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const localGroupsRef = useRef<ConsumerGroup[]>([]);

    const fetchGroups = useCallback(async () => {
        if (!activeClusterId) return;
        setLoading(true);
        setError(null);
        try {
            const data = await invoke<ConsumerGroup[]>('get_consumer_groups', { clusterId: activeClusterId });
            const backendIds = new Set(data.map(g => g.id));
            const locals = localGroupsRef.current.filter(lg => !backendIds.has(lg.id));
            setGroups([...locals, ...data]);
        } catch (e) {
            setError(String(e));
        } finally {
            setLoading(false);
        }
    }, [activeClusterId]);

    useEffect(() => {
        if (activeClusterId) {
            fetchGroups();
            const interval = setInterval(fetchGroups, 10_000);
            return () => clearInterval(interval);
        }
    }, [activeClusterId, fetchGroups]);

    const createGroup = async (groupId: string, topics: string[], protocol: string) => {
        if (!activeClusterId || !groupId.trim()) return;
        try {
            const newGroup = await invoke<ConsumerGroup>('create_consumer_group', {
                clusterId: activeClusterId,
                groupId: groupId.trim(),
                topics,
                protocol,
            });
            localGroupsRef.current = [newGroup, ...localGroupsRef.current];
            setGroups(prev => [newGroup, ...prev]);
            return newGroup;
        } catch (e) {
            throw e;
        }
    };

    const deleteGroup = async (groupId: string) => {
        console.log('[deleteGroup] Called with groupId:', groupId, 'activeClusterId:', activeClusterId);
        if (!activeClusterId) {
            console.error('[deleteGroup] No activeClusterId!');
            return;
        }

        localGroupsRef.current = localGroupsRef.current.filter(g => g.id !== groupId);
        setGroups(prev => prev.filter(g => g.id !== groupId));

        try {
            console.log('[deleteGroup] Calling backend for:', groupId);
            await invoke('delete_consumer_group', {
                clusterId: activeClusterId,
                groupId: groupId
            });
            console.log('[deleteGroup] Success!');
        } catch (e) {
            console.error('[deleteGroup] Failed:', e);
            await fetchGroups();
            throw e;
        }
    };

    return {
        groups,
        loading,
        error,
        fetchGroups,
        createGroup,
        deleteGroup
    };
};
