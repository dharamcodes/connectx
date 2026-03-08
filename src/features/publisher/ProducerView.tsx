import React, { useState } from 'react';
import { Box, Typography, Stack } from '@mui/material';
import { useKafka } from '../../store/KafkaContext';
import { useProducer } from './hooks/useProducer';
import { ProduceHeader } from './components/ProduceHeader';
import { ProduceMessageInput } from './components/ProduceMessageInput';
import { HistoryTable } from './components/HistoryTable';
import { TopicStatsTable } from './components/TopicStatsTable';
import { MessageDetailDialog } from './components/MessageDetailDialog';
import { HistoryEntry, FORMATS } from './types';

const ProducerView: React.FC = () => {
    const {
        activeCluster,
        producerHistory: history,
        removeHistoryEntry: deleteHistoryEntry,
        clearProducerHistory: clearHistory,
        isPublishingLoop,
        publishMode,
        setPublishMode,
        intervalValue,
        setIntervalValue,
        intervalUnit,
        setIntervalUnit,
        togglePublishLoop,
        producerTopic: topic,
        setProducerTopic: setTopic,
        producerPartition: partition,
        setProducerPartition: setPartition,
        producerFormat: format,
        setProducerFormat: setFormat,
        producerCompression: compression,
        setProducerCompression: setCompression,
        producerKey: msgKey,
        setProducerKey: setMsgKey,
        producerValue: msgValue,
        setProducerValue: setMsgValue,
        producerHeaders: headers,
        setProducerHeaders: setHeaders
    } = useKafka();

    const {
        topics,
        topicStats,
        statsLoading,
        sending,
        refreshTopicStats,
        produceMessage,
    } = useProducer(activeCluster?.id);

    // Form Local Layout/UI state only
    const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    // Pagination/View State
    const [histPage, setHistPage] = useState(0);
    const [statsPage, setStatsPage] = useState(0);
    const [viewEntry, setViewEntry] = useState<HistoryEntry | null>(null);

    const HIST_PER_PAGE = 10;
    const STATS_PER_PAGE = 5;

    if (!activeCluster) {
        return (
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 2 }}>
                <Box sx={{ fontSize: 48 }}>🔌</Box>
                <Typography variant="h6" fontWeight={700} sx={{ color: 'primary.main' }}>
                    NO CLUSTER CONNECTED
                </Typography>
                <Typography color="text.secondary">CONNECT TO A CLUSTER FROM THE CLUSTER MANAGER TAB FIRST.</Typography>
            </Box>
        );
    }

    const handleSend = async () => {
        if (!topic || !msgValue.trim()) return;

        const isAuto = partition === 'auto';

        if (isAuto) {
            const partitionCount = topics.find(t => t.name === topic)?.partitions ?? 1;
            let successCount = 0;
            let lastError = '';

            for (let p = 0; p < partitionCount; p++) {
                const stepRes = await produceMessage({
                    topic,
                    partition: p,
                    key: msgKey || null,
                    value: msgValue,
                    headers,
                    compression,
                    formatIndex: format
                });
                if (stepRes && stepRes.success) successCount++;
                else if (stepRes && !stepRes.success) lastError = stepRes.error || 'Unknown Error';
            }

            if (successCount > 0) {
                setHistPage(0);
                setFeedback({ type: 'success', text: `✅ Delivered to ${successCount} partition(s)` });
                refreshTopicStats();
            } else if (lastError) {
                setFeedback({ type: 'error', text: `❌ ${lastError}` });
            }
        } else {
            const res = await produceMessage({
                topic,
                partition: parseInt(partition, 10),
                key: msgKey || null,
                value: msgValue,
                headers,
                compression,
                formatIndex: format
            });

            if (res) {
                setHistPage(0);
                if (res.success) {
                    setFeedback({ type: 'success', text: `✅ Delivered → partition ${res.result.partition}, offset ${res.result.offset}` });
                    refreshTopicStats();
                } else {
                    setFeedback({ type: 'error', text: `❌ ${res.error}` });
                }
            }
        }
    };

    React.useEffect(() => {
        if (feedback) {
            const timer = setTimeout(() => setFeedback(null), 5000);
            return () => clearTimeout(timer);
        }
    }, [feedback]);

    // Live-update the "TOPIC OVERVIEW" message counts seamlessly while actively publishing
    React.useEffect(() => {
        if (!isPublishingLoop) return;
        const intervalId = setInterval(() => {
            refreshTopicStats(true); // silent refresh (does not toggle loading spinner)
        }, 2000);
        return () => clearInterval(intervalId);
    }, [isPublishingLoop, refreshTopicStats]);

    const handleToggleLoop = () => {
        if (isPublishingLoop) {
            togglePublishLoop();
        } else {
            togglePublishLoop({
                topic,
                partition: partition === 'auto' ? 'auto' : parseInt(partition, 10),
                key: msgKey || null,
                value: msgValue,
                headers,
                compression,
                formatIndex: format
            });
        }
    };

    const reproduce = (e: HistoryEntry) => {
        const fi = FORMATS.indexOf(e.format);
        setTopic(e.topic);
        setPartition(String(e.partition));
        setFormat(fi >= 0 ? fi : 0);
        setMsgKey(e.key);
        setMsgValue(e.value);
        setHeaders(e.headers);
        setFeedback(null);
    };

    return (
        <Box sx={{ height: '100%', overflow: 'hidden', p: { xs: 1, sm: 1.5 }, display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: { xs: 1, sm: 1.5 } }}>

            {/* Left Column (Input Form) — 30% */}
            <Stack spacing={{ xs: 1, sm: 1.5 }} sx={{ flex: { md: '0 0 30%' }, minWidth: 0, overflow: 'auto' }}>
                <ProduceHeader
                    topic={topic}
                    onTopicChange={setTopic}
                    partition={partition}
                    onPartitionChange={setPartition}
                    compression={compression}
                    onCompressionChange={setCompression}
                    topics={topics}
                    disabled={isPublishingLoop}
                />
                <ProduceMessageInput
                    formatIndex={format}
                    onFormatChange={setFormat}
                    msgKey={msgKey}
                    onKeyChange={setMsgKey}
                    msgValue={msgValue}
                    onValueChange={setMsgValue}
                    headers={headers}
                    onAddHeader={() => setHeaders([...headers, { key: '', value: '' }])}
                    onRemoveHeader={(idx: number) => setHeaders(headers.filter((_, i) => i !== idx))}
                    onUpdateHeader={(idx: number, f: 'key' | 'value', v: string) => setHeaders(headers.map((h, i) => i === idx ? { ...h, [f]: v } : h))}

                    publishMode={publishMode}
                    onPublishModeChange={setPublishMode}
                    intervalValue={intervalValue}
                    onIntervalValueChange={setIntervalValue}
                    intervalUnit={intervalUnit}
                    onIntervalUnitChange={setIntervalUnit}
                    isPublishingLoop={isPublishingLoop}
                    onTogglePublishLoop={handleToggleLoop}

                    onSend={handleSend}
                    sending={sending}
                    feedback={feedback}
                    onClearFeedback={() => setFeedback(null)}
                />
            </Stack>

            {/* Right Column (Overview & History) — 70% */}
            <Stack spacing={{ xs: 1, sm: 1.5 }} sx={{ flex: { md: '0 0 70%' }, minWidth: 0, height: '100%', overflow: 'hidden' }}>
                <HistoryTable
                    history={history}
                    page={histPage}
                    rowsPerPage={HIST_PER_PAGE}
                    onPageChange={setHistPage}
                    onView={setViewEntry}
                    onReproduce={reproduce}
                    onDelete={deleteHistoryEntry}
                    onClearAll={clearHistory}
                />
                <TopicStatsTable
                    stats={topicStats}
                    loading={statsLoading}
                    page={statsPage}
                    rowsPerPage={STATS_PER_PAGE}
                    onPageChange={setStatsPage}
                    onRefresh={refreshTopicStats}
                />
            </Stack>

            <MessageDetailDialog
                open={!!viewEntry}
                onClose={() => setViewEntry(null)}
                entry={viewEntry}
                onReproduce={reproduce}
            />
        </Box>
    );
};

export default ProducerView;
