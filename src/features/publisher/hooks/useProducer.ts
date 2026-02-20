import { useState, useEffect, useCallback } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { Topic, TopicStat, HistoryEntry, loadHistory, saveHistory, FORMATS } from '../types';

export const useProducer = (activeClusterId: string | undefined) => {
    const [topics, setTopics] = useState<Topic[]>([]);
    const [topicStats, setTopicStats] = useState<TopicStat[]>([]);
    const [statsLoading, setStatsLoading] = useState(false);
    const [history, setHistory] = useState<HistoryEntry[]>(loadHistory());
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

    const refreshTopicStats = useCallback(async () => {
        if (!activeClusterId) {
            setTopicStats([]);
            return;
        }
        setStatsLoading(true);
        try {
            const stats = await invoke<TopicStat[]>('get_topic_stats', { clusterId: activeClusterId });
            setTopicStats(stats.filter(t => !t.name.startsWith('_')));
        } catch (error) {
            console.error('Failed to load topic stats:', error);
        } finally {
            setStatsLoading(false);
        }
    }, [activeClusterId]);

    useEffect(() => {
        if (activeClusterId) {
            loadTopics();
            refreshTopicStats();
        }
    }, [activeClusterId, loadTopics, refreshTopicStats]);

    const produceMessage = async (params: {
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

            const newHistory = [entry, ...history];
            setHistory(newHistory);
            saveHistory(newHistory);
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
            const newHistory = [entry, ...history];
            setHistory(newHistory);
            saveHistory(newHistory);
            return { success: false, entry, error: String(error) };
        } finally {
            setSending(false);
        }
    };

    const clearHistory = () => {
        setHistory([]);
        localStorage.removeItem('connectx_producer_history');
    };

    const deleteHistoryEntry = (id: string) => {
        const updated = history.filter(e => e.id !== id);
        setHistory(updated);
        saveHistory(updated);
    };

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
