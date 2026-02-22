import React, { useState } from 'react';
import {
    Box, Typography, alpha, useTheme, Card,
    Stack, Button, Divider, IconButton, Tooltip
} from '@mui/material';
import {
    TopicRounded as TopicIcon,
    SettingsApplicationsRounded as ConfigIcon,
    VerticalSplitRounded as VerticalSplitIcon,
    ViewStreamRounded as HorizontalSplitIcon
} from '@mui/icons-material';
import { useKafka } from '../../store/KafkaContext';
import { useProducer } from '../publisher/hooks/useProducer';
import { useConsumerGroups } from '../consumers/hooks/useConsumerGroups';
import { useTopics } from '../topics/hooks/useTopics';

// Components
import { ProduceMessageInput } from '../publisher/components/ProduceMessageInput';
import { LiveMessageStream } from '../consumers/components/LiveMessageStream';
import { ConsumerStats } from '../consumers/components/ConsumerStats';
import { useTopicOffsets } from '../consumers/hooks/useTopicOffsets';
import { useLiveGroups } from '../consumers/hooks/useLiveGroups';
import { Header } from '../publisher/types';
import { TopicFormDialog } from '../topics/components/TopicFormDialog';

const WorkspaceView: React.FC = () => {
    const theme = useTheme();
    const {
        activeCluster,
        selectedTopic,
        isConsuming, activeConsumer, consumerMessages,
        startConsumer, stopConsumer, clearMessages
    } = useKafka();

    const [splitMode, setSplitMode] = useState<'vertical' | 'horizontal'>('vertical');
    const [configOpen, setConfigOpen] = useState(false);
    const [formTab, setFormTab] = useState(0);

    // -- Producer State --
    const { produceMessage, refreshTopicStats, sending: producing } = useProducer(activeCluster?.id);
    const [msgKey, setMsgKey] = useState('');
    const [msgValue, setMsgValue] = useState('');
    const [headers, setHeaders] = useState<Header[]>([]);
    const [format, setFormat] = useState(0);
    const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    // -- Topic Config State --
    const {
        topics, fetchTopicConfigs, updateTopicConfigs,
        saving: configSaving, fetchingConfigs,
        customConfigs, setCustomConfigs
    } = useTopics(activeCluster?.id);

    // -- Consumer Group State --
    const { groups } = useConsumerGroups(activeCluster?.id);
    const { activeTopicHW } = useTopicOffsets(activeCluster, activeConsumer, isConsuming);
    const finalGroups = useLiveGroups(groups, activeConsumer, activeTopicHW);
    const totalLag = finalGroups.reduce((s: number, g: any) => s + g.total_lag, 0);

    const handleSend = async () => {
        if (!selectedTopic || !msgValue.trim()) return;
        const res = await produceMessage({
            topic: selectedTopic,
            partition: 0,
            key: msgKey || null,
            value: msgValue,
            headers,
            compression: 'none',
            formatIndex: format
        });
        if (res?.success) {
            setFeedback({ type: 'success', text: 'Sent!' });
            refreshTopicStats();
        } else {
            setFeedback({ type: 'error', text: res?.error || 'Failed' });
        }
    };

    const handleOpenConfig = async () => {
        if (!selectedTopic) return;
        setConfigOpen(true);
        const configs = await fetchTopicConfigs(selectedTopic);
        if (configs) {
            const cfgMap: Record<string, string> = {};
            configs.forEach(c => { if (c.value !== null) cfgMap[c.name] = c.value; });
            setCustomConfigs(cfgMap);
        }
    };

    const handleConfigSubmit = async () => {
        if (!selectedTopic) return;
        const success = await updateTopicConfigs(selectedTopic, customConfigs);
        if (success) setConfigOpen(false);
    };

    const handleQuickStart = () => {
        if (!selectedTopic) return;
        startConsumer([{ topic: selectedTopic, partitions: 1 }], -2);
    };

    if (!activeCluster) {
        return (
            <Box sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Typography color="text.secondary">Connect to a cluster to start working.</Typography>
            </Box>
        );
    }

    const currentTopicObj = topics.find(t => t.name === selectedTopic);

    return (
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', p: 2, gap: 2 }}>
            {!selectedTopic ? (
                <Box sx={{
                    flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
                    justifyContent: 'center', textAlign: 'center', opacity: 0.6
                }}>
                    <TopicIcon sx={{ fontSize: 64, mb: 2, color: 'text.disabled' }} />
                    <Typography variant="h5" fontWeight={700}>Select a Topic</Typography>
                    <Typography variant="body2" color="text.secondary">Choose a topic from the navigator on the left to start working.</Typography>
                </Box>
            ) : (
                <>
                    {/* Unified Workspace Header */}
                    <Card sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', border: '1px solid', borderColor: 'divider', boxShadow: 'none' }}>
                        <Stack direction="row" spacing={2} alignItems="center">
                            <Box sx={{ p: 1, borderRadius: 1.5, bgcolor: alpha(theme.palette.success.main, 0.1), color: 'success.main', display: 'flex' }}>
                                <TopicIcon />
                            </Box>
                            <Box>
                                <Typography variant="h6" fontWeight={900} sx={{ lineHeight: 1.1 }}>{selectedTopic}</Typography>
                                <Typography variant="caption" color="text.secondary">Topic Workspace</Typography>
                            </Box>
                            <Divider orientation="vertical" flexItem sx={{ mx: 1 }} />
                            <ConsumerStats totalLag={totalLag} totalMembers={0} groupCount={0} />
                        </Stack>

                        <Stack direction="row" spacing={1}>
                            <Tooltip title="Toggle Layout">
                                <IconButton onClick={() => setSplitMode(m => m === 'vertical' ? 'horizontal' : 'vertical')} size="small">
                                    {splitMode === 'vertical' ? <VerticalSplitIcon /> : <HorizontalSplitIcon />}
                                </IconButton>
                            </Tooltip>
                            <Button size="small" variant="outlined" startIcon={<ConfigIcon />} onClick={handleOpenConfig}>Topic Config</Button>
                        </Stack>
                    </Card>

                    {/* Split Work Panels */}
                    <Box sx={{
                        flex: 1,
                        display: 'flex',
                        flexDirection: splitMode === 'vertical' ? 'row' : 'column',
                        gap: 2,
                        minHeight: 0
                    }}>
                        {/* Producer Column */}
                        <Card sx={{
                            flex: 1, display: 'flex', flexDirection: 'column',
                            border: '1px solid', borderColor: 'divider', boxShadow: 'none',
                            p: 2
                        }}>
                            <Typography variant="overline" sx={{ fontWeight: 800, mb: 2, display: 'block', color: 'primary.main' }}>
                                Message Producer
                            </Typography>
                            <Box sx={{ flex: 1, overflow: 'auto' }}>
                                <ProduceMessageInput
                                    formatIndex={format} onFormatChange={setFormat}
                                    msgKey={msgKey} onKeyChange={setMsgKey}
                                    msgValue={msgValue} onValueChange={setMsgValue}
                                    headers={headers}
                                    onAddHeader={() => setHeaders(h => [...h, { key: '', value: '' }])}
                                    onRemoveHeader={(i) => setHeaders(h => h.filter((_, idx) => idx !== i))}
                                    onUpdateHeader={(i, f, v) => setHeaders(h => h.map((hdr, idx) => idx === i ? { ...hdr, [f]: v } : hdr))}
                                    onSend={handleSend}
                                    sending={producing}
                                    feedback={feedback}
                                    onClearFeedback={() => setFeedback(null)}
                                />
                            </Box>
                        </Card>

                        {/* Consumer Column */}
                        <Card sx={{
                            flex: 1.2, display: 'flex', flexDirection: 'column',
                            border: '1px solid', borderColor: 'divider', boxShadow: 'none',
                            p: 0, overflow: 'hidden'
                        }}>
                            <Box sx={{ p: 2, pb: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <Typography variant="overline" sx={{ fontWeight: 800, color: 'success.main' }}>
                                    Live Stream
                                </Typography>
                                {!isConsuming && (
                                    <Button
                                        size="small"
                                        variant="contained"
                                        color="success"
                                        onClick={handleQuickStart}
                                        startIcon={<TopicIcon sx={{ fontSize: 14 }} />}
                                        sx={{ height: 32, px: 2 }}
                                    >
                                        Start Tracking
                                    </Button>
                                )}
                            </Box>
                            <Divider />
                            <Box sx={{ flex: 1, overflow: 'hidden' }}>
                                <LiveMessageStream
                                    messages={consumerMessages}
                                    isConsuming={isConsuming}
                                    onStop={stopConsumer}
                                    onClear={clearMessages}
                                    onViewDetail={() => { }}
                                    page={0}
                                    rowsPerPage={50}
                                    onPageChange={() => { }}
                                />
                            </Box>
                        </Card>
                    </Box>
                </>
            )}

            <TopicFormDialog
                open={configOpen}
                isEdit={true}
                onClose={() => setConfigOpen(false)}
                onSubmit={handleConfigSubmit}
                selectedTopic={currentTopicObj || null}
                formTab={formTab}
                onTabChange={setFormTab}
                topicName={selectedTopic || ''}
                onTopicNameChange={() => { }}
                partitions={currentTopicObj?.partitions || 1}
                onPartitionsChange={() => { }}
                replicationFactor={1}
                onReplicationFactorChange={() => { }}
                customConfigs={customConfigs}
                onConfigChange={(k, v) => setCustomConfigs(prev => ({ ...prev, [k]: v }))}
                onRemoveConfig={(k) => setCustomConfigs(prev => {
                    const next = { ...prev };
                    delete next[k];
                    return next;
                })}
                saving={configSaving}
                fetchingConfigs={fetchingConfigs}
                newConfigKey=""
                onNewConfigKeyChange={() => { }}
                newConfigValue=""
                onNewConfigValueChange={() => { }}
                onAddAdvancedConfig={() => { }}
            />
        </Box>
    );
};

export default WorkspaceView;
