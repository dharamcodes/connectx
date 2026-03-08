import React, { useState, useCallback, useRef } from 'react';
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
    // Global-ish lock to prevent parallel executions even across re-renders
    const lockRef = useRef({ active: false, lastTime: 0 });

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

    const handleSend = useCallback(async (e?: React.MouseEvent<HTMLButtonElement>) => {
        e?.stopPropagation();
        e?.preventDefault();

        const now = Date.now();
        // Strict guard: No parallel sends, and at least 1s between manual sends to avoid double-triggers
        if (!topic || !msgValue.trim() || sending || lockRef.current.active || (now - lockRef.current.lastTime < 1000)) {
            return;
        }

        lockRef.current.active = true;
        lockRef.current.lastTime = now;

        try {
            const res = await produceMessage({
                topic,
                partition: partition === 'auto' ? null : parseInt(partition, 10),
                key: msgKey || null,
                value: msgValue,
                headers,
                compression,
                formatIndex: format
            });

            if (res) {
                setHistPage(0);
                if (res.success) {
                    setFeedback({
                        type: 'success',
                        text: `Delivered to partition ${res.result.partition}, offset ${res.result.offset}`
                    });
                    refreshTopicStats();
                } else {
                    setFeedback({ type: 'error', text: `${res.error}` });
                }
            }
        } catch (err) {
            console.error('Failed to produce message:', err);
        } finally {
            // Use longer timeout to ensure UI state (like 'sending') has stabilized
            setTimeout(() => {
                lockRef.current.active = false;
            }, 500);
        }
    }, [topic, msgValue, sending, produceMessage, partition, msgKey, headers, compression, format, refreshTopicStats]);

    // Live-update the "TOPIC OVERVIEW" message counts seamlessly while actively publishing
    React.useEffect(() => {
        if (!isPublishingLoop) return;
        const intervalId = setInterval(() => {
            refreshTopicStats(true); // silent refresh (does not toggle loading spinner)
        }, 2000);
        return () => clearInterval(intervalId);
    }, [isPublishingLoop, refreshTopicStats]);

    const handleToggleLoop = useCallback(() => {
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
    }, [isPublishingLoop, togglePublishLoop, topic, partition, msgKey, msgValue, headers, compression, format]);

    const reproduce = useCallback((e: HistoryEntry) => {
        const fi = FORMATS.indexOf(e.format);
        setTopic(e.topic);
        setPartition(String(e.partition));
        setFormat(fi >= 0 ? fi : 0);
        setMsgKey(e.key);
        setMsgValue(e.value);
        setHeaders(e.headers);
        setFeedback(null);
    }, [setTopic, setPartition, setFormat, setMsgKey, setMsgValue, setHeaders]);

    return (
        <Box sx={{ height: '100%', overflow: 'hidden', display: 'flex', flexDirection: { xs: 'column', md: 'row' } }}>

            {/* Left Column (Input Form Sidebar) — 420px */}
            <Box sx={{
                width: 420,
                flexShrink: 0,
                borderRight: '1px solid',
                borderColor: 'divider',
                bgcolor: 'background.paper',
                backdropFilter: 'blur(12px)',
                height: '100%',
                overflow: 'auto',
                p: 2
            }}>
                <Stack spacing={2}>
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
            </Box>

            {/* Right Column (Overview & History) — Content Area */}
            <Box sx={{ flex: 1, minWidth: 0, height: '100%', overflow: 'hidden', p: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box sx={{ flex: '1 1 50%', minHeight: 0, display: 'flex', flexDirection: 'column' }}>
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
                </Box>
                <Box sx={{ flex: '1 1 50%', minHeight: 0, display: 'flex', flexDirection: 'column' }}>
                    <TopicStatsTable
                        stats={topicStats}
                        loading={statsLoading}
                        page={statsPage}
                        rowsPerPage={STATS_PER_PAGE}
                        onPageChange={setStatsPage}
                        onRefresh={refreshTopicStats}
                    />
                </Box>
            </Box>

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
