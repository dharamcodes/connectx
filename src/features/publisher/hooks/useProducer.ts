import { useState, useEffect, useCallback } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { Topic, TopicStat, HistoryEntry, FORMATS } from '../types';
import { useKafka } from '../../../store/KafkaContext';

export const useProducer = (activeClusterId: string | undefined) => {
    const {
        producerHistory: history,
        addHistoryEntry,
        removeHistoryEntry: deleteHistoryEntry,
        clearProducerHistory: clearHistory
    } = useKafka();
    const [topics, setTopics] = useState<Topic[]>([]);
    const [topicStats, setTopicStats] = useState<TopicStat[]>([]);
    const [statsLoading, setStatsLoading] = useState(false);
    const [sending, setSending] = useState(false);

    const loadTopics = useCallback(async () => {
        if (!activeClusterId) return;
        try {
            const t = await invoke<Topic[]>('get_topics', { id: activeClusterId });
            setTopics(t.filter(x => !x.name.startsWith('_')));
        } catch (error) {
            console.error('Failed to load topics:', error);
        }
    }, [activeClusterId]);

    const refreshTopicStats = useCallback(async (silent: boolean = false) => {
        if (!activeClusterId) {
            setTopicStats([]);
            return;
        }
        if (!silent) setStatsLoading(true);
        try {
            const stats = await invoke<TopicStat[]>('get_topic_stats', { clusterId: activeClusterId });
            setTopicStats(stats.filter(t => !t.name.startsWith('_')));
        } catch (error) {
            console.error('Failed to load topic stats:', error);
        } finally {
            if (!silent) setStatsLoading(false);
        }
    }, [activeClusterId]);

    useEffect(() => {
        if (activeClusterId) {
            loadTopics();
            refreshTopicStats();

            // Set up interval for live updates
            const interval = setInterval(() => {
                loadTopics();
                refreshTopicStats(true);
            }, 10000);
            return () => clearInterval(interval);
        }
    }, [activeClusterId, loadTopics, refreshTopicStats]);

    const produceMessage = useCallback(async (params: {
        topic: string;
        partition: number | null;
        key: string | null;
        value: string;
        headers: { key: string; value: string }[];
        compression: string;
        formatIndex: number;
    }) => {
        if (!activeClusterId) return;
        setSending(true);
        try {
            const result: any = await invoke('produce_message', {
                clusterId: activeClusterId,
                topic: params.topic,
                partition: params.partition,
                key: params.key,
                value: params.value,
                headers: params.headers,
                compression: params.compression,
            });

            const entry: HistoryEntry = {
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
            };

            addHistoryEntry(entry);
            return { success: true, entry, result };
        } catch (error) {
            const entry: HistoryEntry = {
                id: crypto.randomUUID(),
                ts: Date.now(),
                topic: params.topic,
                partition: params.partition ?? 0,
                key: params.key || '',
                value: params.value,
                format: FORMATS[params.formatIndex],
                headers: [...params.headers],
                status: 'error',
                error: String(error),
            };
            addHistoryEntry(entry);
            return { success: false, entry, error: String(error) };
        } finally {
            setSending(false);
        }
    }, [activeClusterId, addHistoryEntry]);

    return {
        topics,
        topicStats,
        statsLoading,
        history,
        sending,
        refreshTopicStats,
        produceMessage,
        clearHistory,
        deleteHistoryEntry
    };
};
