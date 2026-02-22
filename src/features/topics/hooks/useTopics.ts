import { useState, useEffect, useCallback } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { Topic, ConfigEntry } from '../types';
import { useKafka } from '../../../store/KafkaContext';
export const useTopics = (activeClusterId: string | undefined, refreshTrigger: number = 0, onTopicChange?: () => void) => {
    const { onTopicDeleted } = useKafka();
    const [topics, setTopics] = useState<Topic[]>([]);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [fetchingConfigs, setFetchingConfigs] = useState(false);

    const [topicConfigs, setTopicConfigs] = useState<ConfigEntry[]>([]);
    const [customConfigs, setCustomConfigs] = useState<{ [key: string]: string }>({});

    const loadTopics = useCallback(async () => {
        if (!activeClusterId) return;
        setLoading(true);
        try {
            const result: Topic[] = await invoke('get_topics', { id: activeClusterId });
            setTopics(result);
        } catch (error) {
            console.error('Failed to load topics:', error);
        } finally {
            setLoading(false);
        }
    }, [activeClusterId]);

    useEffect(() => {
        if (activeClusterId) {
            loadTopics();
        } else {
            setTopics([]);
        }
    }, [activeClusterId, refreshTrigger, loadTopics]);

    const fetchTopicConfigs = async (topicName: string) => {
        if (!activeClusterId) return;
        setFetchingConfigs(true);
        try {
            const configs: ConfigEntry[] = await invoke('get_topic_configs', {
                id: activeClusterId,
                name: topicName
            });
            setTopicConfigs(configs);
            return configs;
        } catch (error) {
            console.error('Failed to fetch configs:', error);
            return [];
        } finally {
            setFetchingConfigs(false);
        }
    };

    const createTopic = async (name: string, partitions: number, replicationFactor: number, configs: Record<string, string>) => {
        if (!activeClusterId || !name) return;
        try {
            await invoke('create_topic', {
                id: activeClusterId,
                name,
                partitions,
                replicationFactor,
                configs
            });
            loadTopics();
            if (onTopicChange) onTopicChange();
            return true;
        } catch (error) {
            console.error('Failed to create topic:', error);
            throw error;
        }
    };

    const deleteTopic = async (topicName: string) => {
        if (!activeClusterId || !topicName) return;
        setDeleting(true);
        try {
            await invoke('delete_topic', { id: activeClusterId, name: topicName });
            onTopicDeleted(topicName);
            loadTopics();
            if (onTopicChange) onTopicChange();
            return true;
        } catch (error) {
            console.error('Failed to delete topic:', error);
            throw error;
        } finally {
            setDeleting(false);
        }
    };

    const updateTopicConfigs = async (topicName: string, configs: Record<string, string>) => {
        if (!activeClusterId) return;
        setSaving(true);
        try {
            await invoke('update_topic_configs', {
                id: activeClusterId,
                name: topicName,
                configs
            });
            loadTopics();
            return true;
        } catch (error) {
            console.error('Failed to update configs:', error);
            throw error;
        } finally {
            setSaving(false);
        }
    };

    return {
        topics,
        loading,
        saving,
        deleting,
        fetchingConfigs,
        topicConfigs,
        customConfigs,
        setCustomConfigs,
        loadTopics,
        fetchTopicConfigs,
        createTopic,
        deleteTopic,
        updateTopicConfigs
    };
};
