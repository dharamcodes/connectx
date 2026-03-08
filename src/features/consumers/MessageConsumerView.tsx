import React, { useState, useEffect } from 'react';
import { Box, Stack, Typography, Dialog, DialogTitle, DialogContent, DialogActions, Button, Divider } from '@mui/material';
import { invoke } from '@tauri-apps/api/core';
import { useKafka } from '../../store/KafkaContext';
import { ConsumerTopic } from './types';
import { useConsumerGroups } from './hooks/useConsumerGroups';
import { ConsumerForm } from './components/ConsumerForm';
import { CreateGroupForm } from './components/CreateGroupForm';
import { LiveMessageStream } from './components/LiveMessageStream';
import { ConsumerGroupsTable } from './components/ConsumerGroupsTable';
import { MessageDetailDialog } from './components/MessageDetailDialog';
import { useTopicOffsets } from './hooks/useTopicOffsets';
import { useLiveGroups } from './hooks/useLiveGroups';



const MessageConsumerView: React.FC = () => {
    const {
        activeCluster,
        isConsuming, activeConsumer, consumerMessages,
        startConsumer, stopConsumer, clearMessages,
        consumerTopic, setConsumerTopic,
        consumerOffsetType, setConsumerOffsetType,
        consumerCustomOffset, setConsumerCustomOffset,
        consumerGroupType, setConsumerGroupType,
        consumerCustomGroup, setConsumerCustomGroup
    } = useKafka();



    const {
        groups,
        loading: groupsLoading,
        fetchGroups,
        createGroup,
        deleteGroup
    } = useConsumerGroups(activeCluster?.id);

    const [topics, setTopics] = useState<ConsumerTopic[]>([]);
    const [selectedMessage, setSelectedMessage] = useState<any>(null);
    const [detailOpen, setDetailOpen] = useState(false);
    const [msgPage, setMsgPage] = useState(0);
    const MSG_PER_PAGE = 10;

    // Create group state (from ConsumerView)
    const [cgGroupId, setCgGroupId] = useState('');
    const [cgTopics, setCgTopics] = useState<string[]>([]);
    const [cgProtocol, setCgProtocol] = useState('roundrobin');
    const [cgLoading, setCgLoading] = useState(false);
    const [cgError, setCgError] = useState<string | null>(null);

    // Group management state
    const [groupPage, setGroupPage] = useState(0);
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
    const [groupToDelete, setGroupToDelete] = useState<string | null>(null);
    const GROUPS_PER_PAGE = 8;

    const { activeTopicHW } = useTopicOffsets(activeCluster, activeConsumer, isConsuming);
    const finalGroups = useLiveGroups(groups, activeConsumer, activeTopicHW);

    useEffect(() => {
        if (!activeCluster) return;
        invoke<ConsumerTopic[]>('get_topics', { id: activeCluster.id })
            .then(t => setTopics(t.filter(x => !x.name.startsWith('_'))))
            .catch(() => { });
    }, [activeCluster]);

    useEffect(() => {
        if (consumerMessages.length > 0) setMsgPage(0);
    }, [consumerMessages.length]);

    const handleViewMessage = (msg: any) => {
        setSelectedMessage(msg);
        setDetailOpen(true);
    };

    const handleStart = () => {
        if (consumerTopic.length === 0) return;
        const startOff = consumerOffsetType === 'earliest' ? -1 : consumerOffsetType === 'latest' ? -2 : parseInt(consumerCustomOffset || '0', 10);
        const finalGroupId = consumerGroupType === 'custom' ? consumerCustomGroup.trim() : consumerGroupType;

        const selectedTopicConfigs = consumerTopic.map(name => {
            const found = topics.find(t => t.name === name);
            return { topic: name, partitions: found ? found.partitions : 1 };
        });

        startConsumer(selectedTopicConfigs, startOff, finalGroupId || undefined);
        setConsumerGroupType('');
        setConsumerCustomGroup('');
    };

    const handleCreateGroup = async () => {
        if (!cgGroupId.trim()) return;
        setCgLoading(true);
        setCgError(null);
        try {
            await createGroup(cgGroupId, cgTopics, cgProtocol);
            setCgGroupId('');
            setCgTopics([]);
            setCgProtocol('roundrobin');
        } catch (e) {
            setCgError(String(e));
        } finally {
            setCgLoading(false);
        }
    };

    const handleDeleteGroup = async (id: string) => {
        setGroupToDelete(id);
        setDeleteConfirmOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!groupToDelete) return;
        try {
            if (activeConsumer?.groupId === groupToDelete) {
                stopConsumer();
            }
            await deleteGroup(groupToDelete);
            await fetchGroups();
        } catch (e) {
            alert(`Failed to delete group "${groupToDelete}": ${e}`);
        } finally {
            setDeleteConfirmOpen(false);
            setGroupToDelete(null);
        }
    };



    if (!activeCluster) {
        return (
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 2 }}>
                <Box sx={{ fontSize: 48 }}>🔌</Box>
                <Typography variant="h6" fontWeight={700} sx={{ color: 'primary.main' }}>NO CLUSTER CONNECTED</Typography>
                <Typography color="text.secondary">CONNECT TO A CLUSTER FROM THE CLUSTERS TAB FIRST.</Typography>
            </Box>
        );
    }

    return (
        <Box sx={{ height: '100%', overflow: 'hidden', display: 'flex', flexDirection: { xs: 'column', md: 'row' } }}>

            {/* Left Column (Management Sidebar) — 420px */}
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
                    <ConsumerForm
                        isConsuming={isConsuming}
                        onStart={handleStart}
                        onStop={stopConsumer}
                        topics={topics}
                        groups={groups}
                        dlgTopic={consumerTopic}
                        onTopicChange={setConsumerTopic}
                        dlgOffset={consumerOffsetType}
                        onOffsetChange={setConsumerOffsetType}
                        dlgCustomOffset={consumerCustomOffset}
                        onCustomOffsetChange={setConsumerCustomOffset}
                        dlgGroup={consumerGroupType}
                        onGroupChange={setConsumerGroupType}
                        dlgCustomGroup={consumerCustomGroup}
                        onCustomGroupChange={setConsumerCustomGroup}
                    />

                    <Divider sx={{ borderStyle: 'dashed', my: 0.5 }} />

                    <CreateGroupForm
                        topics={topics}
                        cgGroupId={cgGroupId}
                        onGroupIdChange={setCgGroupId}
                        cgTopics={cgTopics}
                        onTopicsChange={setCgTopics}
                        cgProtocol={cgProtocol}
                        onProtocolChange={setCgProtocol}
                        onCreate={handleCreateGroup}
                        loading={cgLoading}
                        error={cgError}
                    />
                </Stack>
            </Box>

            {/* Right Column — Content Area */}
            <Box sx={{ flex: 1, minWidth: 0, height: '100%', overflow: 'auto', p: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box sx={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Box sx={{ flex: '1 1 50%', minHeight: 0, display: 'flex', flexDirection: 'column' }}>
                        <LiveMessageStream
                            messages={consumerMessages}
                            isConsuming={isConsuming}
                            onStop={stopConsumer}
                            onClear={clearMessages}
                            onViewDetail={handleViewMessage}
                            page={msgPage}
                            rowsPerPage={MSG_PER_PAGE}
                            onPageChange={setMsgPage}
                        />
                    </Box>

                    <Box sx={{ flex: '1 1 40%', minHeight: 0, display: 'flex', flexDirection: 'column' }}>
                        <ConsumerGroupsTable
                            groups={finalGroups}
                            loading={groupsLoading}
                            page={groupPage}
                            rowsPerPage={GROUPS_PER_PAGE}
                            onPageChange={setGroupPage}
                            onRefresh={fetchGroups}
                            onDelete={handleDeleteGroup}
                        />
                    </Box>
                </Box>
            </Box>

            <MessageDetailDialog
                open={detailOpen}
                onClose={() => setDetailOpen(false)}
                message={selectedMessage}
            />

            <Dialog open={deleteConfirmOpen} onClose={() => setDeleteConfirmOpen(false)}>
                <DialogTitle sx={{ fontWeight: 800, fontSize: '1rem' }}>DELETE CONSUMER GROUP</DialogTitle>
                <DialogContent>
                    <Typography variant="body2">ARE YOU SURE YOU WANT TO PERMANENTLY DELETE CONSUMER GROUP "{groupToDelete}"?</Typography>
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={() => setDeleteConfirmOpen(false)} sx={{ fontWeight: 700 }}>CANCEL</Button>
                    <Button onClick={handleConfirmDelete} color="error" variant="contained" sx={{ fontWeight: 700, borderRadius: 2 }}>DELETE</Button>
                </DialogActions>
            </Dialog>
        </Box >
    );
};

export default MessageConsumerView;
