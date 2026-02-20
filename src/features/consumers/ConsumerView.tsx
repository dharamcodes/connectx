import React, { useState, useEffect } from 'react';
import { Box, Stack, Typography, Dialog, DialogTitle, DialogContent, DialogActions, Button } from '@mui/material';
import { invoke } from '@tauri-apps/api/core';
import { useKafka } from '../../store/KafkaContext';
import { ConsumerTopic } from './types';
import { useConsumerGroups } from './hooks/useConsumerGroups';
import { ConsumerForm } from './components/ConsumerForm';
import { CreateGroupForm } from './components/CreateGroupForm';
import { ConsumerStats } from './components/ConsumerStats';
import { ConsumerGroupsTable } from './components/ConsumerGroupsTable';
import { LiveMessageStream } from './components/LiveMessageStream';
import { MessageDetailDialog } from './components/MessageDetailDialog';
import { useTopicOffsets } from './hooks/useTopicOffsets';
import { useLiveGroups } from './hooks/useLiveGroups';

const ConsumerView: React.FC = () => {
    const {
        activeCluster,
        isConsuming, activeConsumer, consumerMessages,
        startConsumer, stopConsumer, clearMessages
    } = useKafka();

    const {
        groups,
        loading: groupsLoading,
        fetchGroups,
        createGroup,
        deleteGroup
    } = useConsumerGroups(activeCluster?.id);

    // Context Topics
    const [topics, setTopics] = useState<ConsumerTopic[]>([]);
    useEffect(() => {
        if (!activeCluster) return;
        invoke<ConsumerTopic[]>('get_topics', { id: activeCluster.id })
            .then(t => setTopics(t.filter(x => !x.name.startsWith('_'))))
            .catch(() => { });
    }, [activeCluster]);

    // New consumer state
    const [dlgTopic, setDlgTopic] = useState<string[]>([]);
    const [dlgOffset, setDlgOffset] = useState<string>('latest');
    const [dlgCustomOffset, setDlgCustomOffset] = useState('');
    const [dlgGroup, setDlgGroup] = useState<string>('');
    const [dlgCustomGroup, setDlgCustomGroup] = useState('');

    // Create group state
    const [cgGroupId, setCgGroupId] = useState('');
    const [cgTopics, setCgTopics] = useState<string[]>([]);
    const [cgProtocol, setCgProtocol] = useState('roundrobin');
    const [cgLoading, setCgLoading] = useState(false);
    const [cgError, setCgError] = useState<string | null>(null);

    const { activeTopicHW } = useTopicOffsets(activeCluster, activeConsumer, isConsuming);

    // View state
    const [selectedMessage, setSelectedMessage] = useState<any>(null);
    const [detailOpen, setDetailOpen] = useState(false);
    const [msgPage, setMsgPage] = useState(0);
    const [groupPage, setGroupPage] = useState(0);
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
    const [groupToDelete, setGroupToDelete] = useState<string | null>(null);
    const MSG_PER_PAGE = 5;
    const GROUPS_PER_PAGE = 5;

    useEffect(() => {
        if (consumerMessages.length > 0) setMsgPage(0);
    }, [consumerMessages.length]);

    const handleViewMessage = (msg: any) => {
        setSelectedMessage(msg);
        setDetailOpen(true);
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
        console.log('[handleDeleteGroup] Called with id:', id);
        setGroupToDelete(id);
        setDeleteConfirmOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!groupToDelete) return;
        console.log('[handleConfirmDelete] Proceeding with delete for:', groupToDelete);

        try {
            if (activeConsumer?.groupId === groupToDelete) {
                stopConsumer();
            }

            await deleteGroup(groupToDelete);
            await fetchGroups();
            console.log('[handleConfirmDelete] Delete completed');
        } catch (e) {
            console.error('[handleConfirmDelete] Error:', e);
            alert(`Failed to delete group "${groupToDelete}": ${e}`);
        } finally {
            setDeleteConfirmOpen(false);
            setGroupToDelete(null);
        }
    };

    const handleStart = () => {
        if (dlgTopic.length === 0) return;
        const startOff = dlgOffset === 'earliest' ? -1 : dlgOffset === 'latest' ? -2 : parseInt(dlgCustomOffset || '0', 10);
        const finalGroupId = dlgGroup === 'custom' ? dlgCustomGroup.trim() : dlgGroup;

        const selectedTopicConfigs = dlgTopic.map(name => {
            const found = topics.find(t => t.name === name);
            return { topic: name, partitions: found ? found.partitions : 1 };
        });

        startConsumer(selectedTopicConfigs, startOff, finalGroupId || undefined);
        setDlgGroup('');
        setDlgCustomGroup('');
    };

    const finalGroups = useLiveGroups(groups, activeConsumer, activeTopicHW);

    const totalLag = finalGroups.reduce((s: number, g: any) => s + g.total_lag, 0);
    const totalMembers = finalGroups.reduce((s: number, g: any) => s + g.members, 0);

    if (!activeCluster) {
        return (
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 2 }}>
                <Box sx={{ fontSize: 48 }}>🔌</Box>
                <Typography variant="h6" fontWeight={700} sx={{ color: 'primary.main' }}>No Cluster Connected</Typography>
                <Typography color="text.secondary">Connect to a cluster from the Monitor tab first.</Typography>
            </Box>
        );
    }

    return (
        <Box sx={{ height: '100%', overflow: 'hidden', p: { xs: 1, sm: 1.5 }, display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ flex: 1, display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: { xs: 1, sm: 1.5 }, overflow: 'hidden' }}>
                {/* Left Column (Forms) — 30% */}
                <Stack spacing={{ xs: 1, sm: 1.5 }} sx={{ flex: { md: '0 0 30%' }, minWidth: 0, overflow: 'auto' }}>
                    <ConsumerForm
                        isConsuming={isConsuming}
                        onStart={handleStart}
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

                {/* Right Column (Tables & Stats) — 70% */}
                <Stack spacing={{ xs: 1, sm: 1.5 }} sx={{ flex: { md: '0 0 70%' }, minWidth: 0, height: '100%', overflow: 'hidden' }}>
                    <ConsumerStats totalLag={totalLag} totalMembers={totalMembers} groupCount={finalGroups.length} />
                    <ConsumerGroupsTable
                        groups={finalGroups}
                        loading={groupsLoading}
                        page={groupPage}
                        rowsPerPage={GROUPS_PER_PAGE}
                        onPageChange={setGroupPage}
                        onRefresh={fetchGroups}
                        onDelete={handleDeleteGroup}
                    />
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
                </Stack>

                <MessageDetailDialog
                    open={detailOpen}
                    onClose={() => setDetailOpen(false)}
                    message={selectedMessage}
                />

                <Dialog open={deleteConfirmOpen} onClose={() => setDeleteConfirmOpen(false)}>
                    <DialogTitle>Delete Consumer Group</DialogTitle>
                    <DialogContent>
                        <Typography>Are you sure you want to delete consumer group "{groupToDelete}"?</Typography>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setDeleteConfirmOpen(false)}>Cancel</Button>
                        <Button onClick={handleConfirmDelete} color="error" variant="contained">Delete</Button>
                    </DialogActions>
                </Dialog>
            </Box>
        </Box>
    );
};

export default ConsumerView;
