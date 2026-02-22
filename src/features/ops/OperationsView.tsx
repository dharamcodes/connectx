import React, { useState, useEffect } from 'react';
import {
    Box, Stack, Typography, alpha, useTheme, Card,
    IconButton, Collapse, Divider, Tab, Tabs,
    Dialog, DialogTitle, DialogContent, DialogActions, Button, Grid
} from '@mui/material';
import {
    ExpandMoreRounded as ExpandMoreIcon,
    ExpandLessRounded as ExpandLessIcon,
    PublishRounded as ProduceIcon,
    RecordVoiceOverRounded as ConsumeIcon,
    HistoryRounded as HistoryIcon,
    LiveTvRounded as StreamIcon,
    GroupWorkRounded as GroupsIcon
} from '@mui/icons-material';
import { useKafka } from '../../store/KafkaContext';
import { useProducer } from '../publisher/hooks/useProducer';
import { useConsumerGroups } from '../consumers/hooks/useConsumerGroups';
import { useTopicOffsets } from '../consumers/hooks/useTopicOffsets';
import { useLiveGroups } from '../consumers/hooks/useLiveGroups';
import { invoke } from '@tauri-apps/api/core';

// Producer Components
import { ProduceHeader } from '../publisher/components/ProduceHeader';
import { ProduceMessageInput } from '../publisher/components/ProduceMessageInput';
import { HistoryTable } from '../publisher/components/HistoryTable';
import { TopicStatsTable } from '../publisher/components/TopicStatsTable';
import { MessageDetailDialog as ProducerDetailDialog } from '../publisher/components/MessageDetailDialog';
import { HistoryEntry, Header, FORMATS } from '../publisher/types';

// Consumer Components
import { ConsumerTopic } from '../consumers/types';
import { ConsumerForm } from '../consumers/components/ConsumerForm';
import { CreateGroupForm } from '../consumers/components/CreateGroupForm';
import { ConsumerStats } from '../consumers/components/ConsumerStats';
import { ConsumerGroupsTable } from '../consumers/components/ConsumerGroupsTable';
import { LiveMessageStream } from '../consumers/components/LiveMessageStream';
import { MessageDetailDialog as ConsumerDetailDialog } from '../consumers/components/MessageDetailDialog';


const OperationsView: React.FC = () => {
    const theme = useTheme();
    const {
        activeCluster,
        selectedTopic, setSelectedTopic,
        isConsuming, activeConsumer, consumerMessages,
        startConsumer, stopConsumer, clearMessages
    } = useKafka();

    // -- Producer Hook & State --
    const {
        topics: producerTopics,
        topicStats,
        statsLoading,
        history,
        sending,
        refreshTopicStats,
        produceMessage,
        clearHistory,
        deleteHistoryEntry
    } = useProducer(activeCluster?.id);

    const [topic, setTopic] = useState('');
    const [partition, setPartition] = useState<string>('auto');
    const [format, setFormat] = useState(0);
    const [compression, setCompression] = useState('none');
    const [msgKey, setMsgKey] = useState('');
    const [msgValue, setMsgValue] = useState('');
    const [headers, setHeaders] = useState<Header[]>([]);
    const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
    const [prodViewEntry, setProdViewEntry] = useState<HistoryEntry | null>(null);

    // Sync local topic with global selectedTopic
    useEffect(() => {
        if (selectedTopic) {
            setTopic(selectedTopic);
            setDlgTopic([selectedTopic]);
        }
    }, [selectedTopic]);

    // -- Consumer Hook & State --
    const {
        groups,
        loading: groupsLoading,
        fetchGroups,
        createGroup,
        deleteGroup
    } = useConsumerGroups(activeCluster?.id);

    const [topics, setTopics] = useState<ConsumerTopic[]>([]);
    useEffect(() => {
        if (!activeCluster) return;
        invoke<ConsumerTopic[]>('get_topics', { id: activeCluster.id })
            .then(t => setTopics(t.filter(x => !x.name.startsWith('_'))))
            .catch(() => { });
    }, [activeCluster]);

    const [dlgTopic, setDlgTopic] = useState<string[]>([]);
    const [dlgOffset, setDlgOffset] = useState<string>('latest');
    const [dlgCustomOffset, setDlgCustomOffset] = useState('');
    const [dlgGroup, setDlgGroup] = useState<string>('');
    const [dlgCustomGroup, setDlgCustomGroup] = useState('');

    const [cgGroupId, setCgGroupId] = useState('');
    const [cgTopics, setCgTopics] = useState<string[]>([]);
    const [cgProtocol, setCgProtocol] = useState('roundrobin');
    const [cgLoading, setCgLoading] = useState(false);
    const [cgError, setCgError] = useState<string | null>(null);

    const { activeTopicHW } = useTopicOffsets(activeCluster, activeConsumer, isConsuming);
    const finalGroups = useLiveGroups(groups, activeConsumer, activeTopicHW);
    const totalLag = finalGroups.reduce((s: number, g: any) => s + g.total_lag, 0);
    const totalMembers = finalGroups.reduce((s: number, g: any) => s + g.members, 0);

    const [selectedMessage, setSelectedMessage] = useState<any>(null);
    const [consDetailOpen, setConsDetailOpen] = useState(false);
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
    const [groupToDelete, setGroupToDelete] = useState<string | null>(null);

    // -- Workbench UI State --
    const [rightTab, setRightTab] = useState(0); // 0: Live Stream, 1: Groups, 2: History, 3: Topic Overview
    const [expandProducer, setExpandProducer] = useState(true);

    const HIST_PER_PAGE = 10;
    const MSG_PER_PAGE = 8;
    const GROUPS_PER_PAGE = 5;
    const STATS_PER_PAGE = 8;

    const [histPage, setHistPage] = useState(0);
    const [msgPage, setMsgPage] = useState(0);
    const [groupPage, setGroupPage] = useState(0);
    const [statsPage, setStatsPage] = useState(0);

    // -- Handlers --
    const handleSend = async () => {
        const targetTopic = topic || selectedTopic;
        if (!targetTopic || !msgValue.trim()) {
            setFeedback({ type: 'error', text: 'Select a topic and enter message content.' });
            return;
        }

        const isAuto = partition === 'auto';
        if (isAuto) {
            const partitionCount = producerTopics.find(t => t.name === targetTopic)?.partitions ?? 1;
            let successCount = 0;
            let lastError = '';
            for (let p = 0; p < partitionCount; p++) {
                const stepRes = await produceMessage({
                    topic: targetTopic, partition: p, key: msgKey || null, value: msgValue,
                    headers, compression, formatIndex: format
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
                topic: targetTopic, partition: parseInt(partition, 10), key: msgKey || null, value: msgValue,
                headers, compression, formatIndex: format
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

    const reproduce = (e: HistoryEntry) => {
        const fi = FORMATS.indexOf(e.format);
        setSelectedTopic(e.topic);
        setTopic(e.topic);
        setPartition(String(e.partition));
        setFormat(fi >= 0 ? fi : 0);
        setMsgKey(e.key);
        setMsgValue(e.value);
        setHeaders(e.headers);
        setFeedback(null);
        setExpandProducer(true);
    };

    const handleStartConsumer = () => {
        const finalTopics = dlgTopic.length > 0 ? dlgTopic : (selectedTopic ? [selectedTopic] : []);
        if (finalTopics.length === 0) return;

        const startOff = dlgOffset === 'earliest' ? -1 : dlgOffset === 'latest' ? -2 : parseInt(dlgCustomOffset || '0', 10);
        const finalGroupId = dlgGroup === 'custom' ? dlgCustomGroup.trim() : dlgGroup;
        const selectedTopicConfigs = finalTopics.map(name => {
            const found = topics.find(t => t.name === name);
            return { topic: name, partitions: found ? found.partitions : 1 };
        });
        startConsumer(selectedTopicConfigs, startOff, finalGroupId || undefined);
        setRightTab(0); // View stream
    };

    const handleCreateGroup = async () => {
        if (!cgGroupId.trim()) return;
        setCgLoading(true);
        setCgError(null);
        try {
            await createGroup(cgGroupId, cgTopics, cgProtocol);
            setCgGroupId(''); setCgTopics([]); setCgProtocol('roundrobin');
            setRightTab(1); // View groups
        } catch (e) {
            setCgError(String(e));
        } finally {
            setCgLoading(false);
        }
    };

    if (!activeCluster) return null;

    return (
        <Box sx={{
            height: '100%', display: 'flex', flexDirection: 'column',
            p: 1.5, gap: 1, overflow: 'hidden'
        }}>

            {/* Workbench Top Pane: Message Production / Tooling */}
            <Card sx={{
                flexShrink: 0, border: '1px solid', borderColor: 'divider', boxShadow: 'none',
                overflow: 'visible'
            }}>
                <Box sx={{
                    px: 1.5, py: 0.75, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    borderBottom: expandProducer ? '1px solid' : 'none', borderColor: 'divider',
                    bgcolor: alpha(theme.palette.background.default, 0.4)
                }}>
                    <Stack direction="row" spacing={2} alignItems="center">
                        <Stack direction="row" spacing={1} alignItems="center">
                            <ProduceIcon sx={{ fontSize: 18, color: 'primary.main' }} />
                            <Typography variant="overline" sx={{ fontWeight: 800 }}>Producer Workbench</Typography>
                        </Stack>
                        {selectedTopic && (
                            <Box sx={{ px: 1, py: 0.25, borderRadius: 1, bgcolor: alpha(theme.palette.primary.main, 0.1), display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Typography variant="caption" sx={{ fontWeight: 800, color: 'primary.main', fontSize: '0.65rem', textTransform: 'uppercase' }}>Active Target:</Typography>
                                <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.primary', fontSize: '0.65rem' }}>{selectedTopic}</Typography>
                            </Box>
                        )}
                    </Stack>
                    <IconButton size="small" onClick={() => setExpandProducer(!expandProducer)}>
                        {expandProducer ? <ExpandLessIcon fontSize="small" /> : <ExpandMoreIcon fontSize="small" />}
                    </IconButton>
                </Box>
                <Collapse in={expandProducer}>
                    <Box sx={{ p: 1.5 }}>
                        <Grid container spacing={2}>
                            <Grid size={{ xs: 12, md: 4 }}>
                                <ProduceHeader
                                    topic={topic} onTopicChange={setTopic}
                                    partition={partition} onPartitionChange={setPartition}
                                    compression={compression} onCompressionChange={setCompression}
                                    topics={producerTopics}
                                />
                            </Grid>
                            <Grid size={{ xs: 12, md: 8 }}>
                                <ProduceMessageInput
                                    formatIndex={format} onFormatChange={setFormat}
                                    msgKey={msgKey} onKeyChange={setMsgKey}
                                    msgValue={msgValue} onValueChange={setMsgValue}
                                    headers={headers}
                                    onAddHeader={() => setHeaders(h => [...h, { key: '', value: '' }])}
                                    onRemoveHeader={(i: number) => setHeaders(h => h.filter((_, idx) => idx !== i))}
                                    onUpdateHeader={(i: number, f: 'key' | 'value', v: string) => setHeaders(h => h.map((hdr, idx) => idx === i ? { ...hdr, [f]: v } : hdr))}
                                    onSend={handleSend}
                                    sending={sending}
                                    feedback={feedback}
                                    onClearFeedback={() => setFeedback(null)}
                                />
                            </Grid>
                        </Grid>
                    </Box>
                </Collapse>
            </Card>

            {/* Workbench Bottom Pane: Data Hub & Consumers */}
            <Box sx={{
                flex: 1, display: 'flex', gap: 1, minHeight: 0, overflow: 'hidden'
            }}>
                {/* Unified Data Hub (Main Content) */}
                <Card sx={{
                    flex: 1, display: 'flex', flexDirection: 'column',
                    border: '1px solid', borderColor: 'divider', boxShadow: 'none',
                    minWidth: 0
                }}>
                    <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 1, pt: 0.5, bgcolor: alpha(theme.palette.background.default, 0.4) }}>
                        <Tabs
                            value={rightTab}
                            onChange={(_, v) => setRightTab(v)}
                            sx={{ minHeight: 36, '& .MuiTab-root': { minHeight: 36, fontSize: '0.65rem', fontWeight: 800 } }}
                        >
                            <Tab icon={<StreamIcon sx={{ fontSize: 16 }} />} iconPosition="start" label="Live Stream" />
                            <Tab icon={<GroupsIcon sx={{ fontSize: 16 }} />} iconPosition="start" label="Groups" />
                            <Tab icon={<HistoryIcon sx={{ fontSize: 16 }} />} iconPosition="start" label="History" />
                            <Tab icon={<HistoryIcon sx={{ fontSize: 16 }} />} iconPosition="start" label="Stats" />
                        </Tabs>
                    </Box>
                    <Box sx={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                        {rightTab === 0 && (
                            <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                                <Box sx={{ p: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
                                    <ConsumerStats totalLag={totalLag} totalMembers={totalMembers} groupCount={finalGroups.length} />
                                </Box>
                                <Box sx={{ flex: 1, overflow: 'hidden' }}>
                                    <LiveMessageStream
                                        messages={consumerMessages}
                                        isConsuming={isConsuming}
                                        onStop={stopConsumer}
                                        onClear={clearMessages}
                                        onViewDetail={(m) => { setSelectedMessage(m); setConsDetailOpen(true); }}
                                        page={msgPage}
                                        rowsPerPage={MSG_PER_PAGE}
                                        onPageChange={setMsgPage}
                                    />
                                </Box>
                            </Box>
                        )}
                        {rightTab === 1 && (
                            <ConsumerGroupsTable
                                groups={finalGroups}
                                loading={groupsLoading}
                                page={groupPage}
                                rowsPerPage={GROUPS_PER_PAGE}
                                onPageChange={setGroupPage}
                                onRefresh={fetchGroups}
                                onDelete={(id) => { setGroupToDelete(id); setDeleteConfirmOpen(true); }}
                            />
                        )}
                        {rightTab === 2 && (
                            <HistoryTable
                                history={history}
                                page={histPage}
                                rowsPerPage={HIST_PER_PAGE}
                                onPageChange={setHistPage}
                                onView={setProdViewEntry}
                                onReproduce={reproduce}
                                onDelete={deleteHistoryEntry}
                                onClearAll={clearHistory}
                            />
                        )}
                        {rightTab === 3 && (
                            <TopicStatsTable
                                stats={topicStats}
                                loading={statsLoading}
                                page={statsPage}
                                rowsPerPage={STATS_PER_PAGE}
                                onPageChange={setStatsPage}
                                onRefresh={refreshTopicStats}
                            />
                        )}
                    </Box>
                </Card>

                {/* Consumer Control Sidebar (Quick Action) */}
                <Card sx={{
                    width: 320, flexShrink: 0, border: '1px solid', borderColor: 'divider', boxShadow: 'none',
                    display: { xs: 'none', lg: 'flex' }, flexDirection: 'column', p: 1.5, gap: 1.5,
                    overflow: 'auto', bgcolor: alpha(theme.palette.background.default, 0.2)
                }}>
                    <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                        <ConsumeIcon sx={{ fontSize: 16, color: 'success.main' }} />
                        <Typography variant="overline" sx={{ fontWeight: 800 }}>Stream Controls</Typography>
                    </Stack>
                    <ConsumerForm
                        isConsuming={isConsuming}
                        onStart={handleStartConsumer}
                        onStop={stopConsumer}
                        topics={topics}
                        groups={groups}
                        dlgTopic={dlgTopic}
                        onTopicChange={setDlgTopic as any}
                        dlgOffset={dlgOffset}
                        onOffsetChange={setDlgOffset}
                        dlgCustomOffset={dlgCustomOffset}
                        onCustomOffsetChange={setDlgCustomOffset}
                        dlgGroup={dlgGroup}
                        onGroupChange={setDlgGroup}
                        dlgCustomGroup={dlgCustomGroup}
                        onCustomGroupChange={setDlgCustomGroup}
                    />
                    <Divider sx={{ my: 1 }} />
                    <CreateGroupForm
                        topics={topics}
                        cgGroupId={cgGroupId} onGroupIdChange={setCgGroupId}
                        cgTopics={cgTopics} onTopicsChange={setCgTopics}
                        cgProtocol={cgProtocol} onProtocolChange={setCgProtocol}
                        onCreate={handleCreateGroup}
                        loading={cgLoading} error={cgError}
                    />
                </Card>
            </Box>

            {/* Dialogs */}
            <ProducerDetailDialog
                open={!!prodViewEntry}
                onClose={() => setProdViewEntry(null)}
                entry={prodViewEntry}
                onReproduce={reproduce}
            />
            <ConsumerDetailDialog
                open={consDetailOpen}
                onClose={() => setConsDetailOpen(false)}
                message={selectedMessage}
            />
            <Dialog open={deleteConfirmOpen} onClose={() => setDeleteConfirmOpen(false)}>
                <DialogTitle sx={{ variant: 'h6', fontWeight: 800 }}>Delete Consumer Group</DialogTitle>
                <DialogContent>
                    <Typography variant="body2" sx={{ my: 2 }}>Are you sure you want to delete consumer group <b>{groupToDelete}</b>? This action cannot be undone.</Typography>
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={() => setDeleteConfirmOpen(false)} color="inherit">Cancel</Button>
                    <Button onClick={async () => {
                        if (groupToDelete) {
                            if (activeConsumer?.groupId === groupToDelete) stopConsumer();
                            await deleteGroup(groupToDelete);
                            await fetchGroups();
                            setDeleteConfirmOpen(false);
                            setGroupToDelete(null);
                        }
                    }} color="error" variant="contained">Delete Group</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default OperationsView;
