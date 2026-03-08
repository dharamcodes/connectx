import React, { useState, useEffect } from 'react';
import { Box, Stack, Typography, Dialog, DialogTitle, DialogContent, DialogActions, Button } from '@mui/material';
import { invoke } from '@tauri-apps/api/core';
import { useKafka } from '../../store/KafkaContext';
import { ConsumerTopic } from './types';
import { useConsumerGroups } from './hooks/useConsumerGroups';
import { CreateGroupForm } from './components/CreateGroupForm';
import { ConsumerStats } from './components/ConsumerStats';
import { ConsumerGroupsTable } from './components/ConsumerGroupsTable';
import { useTopicOffsets } from './hooks/useTopicOffsets';
import { useLiveGroups } from './hooks/useLiveGroups';

const ConsumerView: React.FC = () => {
    const {
        activeCluster,
        isConsuming, activeConsumer, stopConsumer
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

    // Create group state
    const [cgGroupId, setCgGroupId] = useState('');
    const [cgTopics, setCgTopics] = useState<string[]>([]);
    const [cgProtocol, setCgProtocol] = useState('roundrobin');
    const [cgLoading, setCgLoading] = useState(false);
    const [cgError, setCgError] = useState<string | null>(null);

    const { activeTopicHW } = useTopicOffsets(activeCluster, activeConsumer, isConsuming);

    // View state
    const [groupPage, setGroupPage] = useState(0);
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
    const [groupToDelete, setGroupToDelete] = useState<string | null>(null);
    const GROUPS_PER_PAGE = 5;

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
            console.error('[handleConfirmDelete] Error:', e);
            alert(`Failed to delete group "${groupToDelete}": ${e}`);
        } finally {
            setDeleteConfirmOpen(false);
            setGroupToDelete(null);
        }
    };

    const finalGroups = useLiveGroups(groups, activeConsumer, activeTopicHW);

    const totalLag = finalGroups.reduce((s: number, g: any) => s + g.total_lag, 0);
    const totalMembers = finalGroups.reduce((s: number, g: any) => s + g.members, 0);

    if (!activeCluster) {
        return (
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 2 }}>
                <Box sx={{ fontSize: 48 }}>🔌</Box>
                <Typography variant="h6" fontWeight={700} sx={{ color: 'primary.main' }}>NO CLUSTER CONNECTED</Typography>
                <Typography color="text.secondary">CONNECT TO A CLUSTER FROM THE CLUSTER MANAGER TAB FIRST.</Typography>
            </Box>
        );
    }

    return (
        <Box sx={{ height: '100%', overflow: 'hidden', p: { xs: 1, sm: 1.5 }, display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ flex: 1, display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: { xs: 1, sm: 1.5 }, overflow: 'hidden' }}>
                {/* Left Column (Forms) — 30% */}
                <Stack spacing={{ xs: 1, sm: 1.5 }} sx={{ flex: { md: '0 0 30%' }, minWidth: 0, overflow: 'auto' }}>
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
                </Stack>

                <Dialog open={deleteConfirmOpen} onClose={() => setDeleteConfirmOpen(false)}>
                    <DialogTitle>DELETE CONSUMER GROUP</DialogTitle>
                    <DialogContent>
                        <Typography>ARE YOU SURE YOU WANT TO DELETE CONSUMER GROUP "{groupToDelete}"?</Typography>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setDeleteConfirmOpen(false)}>CANCEL</Button>
                        <Button onClick={handleConfirmDelete} color="error" variant="contained">DELETE</Button>
                    </DialogActions>
                </Dialog>
            </Box>
        </Box>
    );
};

export default ConsumerView;
