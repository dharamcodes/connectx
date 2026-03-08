import React, { useState, useCallback } from 'react';
import {
    Box, Card, alpha, useTheme, Typography, Stack, useMediaQuery, Button, Grid, CircularProgress
} from '@mui/material';
import {
    TableChartRounded as TopicIcon,
    AddRounded as AddIcon,
    DnsRounded
} from '@mui/icons-material';
import { useKafka } from '../../store/KafkaContext';
import { useClusterMetadata } from './hooks/useClusterMetadata';
import { ConnectionHeader } from './components/ConnectionHeader';
import { StatCardsGrid } from './components/StatCardsGrid';
import TopicList from '../topics/TopicList';
import ClusterSidebar from '../clusters/ClusterSidebar';
import { TopicFormDialog } from '../topics/components/TopicFormDialog';
import { useTopics } from '../topics/hooks/useTopics';
import { ClusterModal } from '../clusters/components/ClusterModal';
import { useClusters } from '../clusters/hooks/useClusters';
import { Cluster } from '../clusters/types';
import { ClusterCard } from '../clusters/components/ClusterCard';
import { ClusterDeleteDialog } from '../clusters/components/ClusterDeleteDialog';

const ConnectionView: React.FC = () => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));
    const { activeCluster, setActiveCluster } = useKafka();

    // Hooks
    const { fetchMetadata, loading: metadataLoading, metadata } = useClusterMetadata(activeCluster?.id);
    const { saveCluster, clusters, loading: clustersLoading, connectingId, connectCluster, deleteCluster } = useClusters();
    const { createTopic, saving: topicSaving } = useTopics(activeCluster?.id);

    // Refresh State
    const [refreshKey, setRefreshKey] = useState(0);

    // Topic Creation State
    const [topicCreateOpen, setTopicCreateOpen] = useState(false);
    const [topicName, setTopicName] = useState('');
    const [partitions, setPartitions] = useState<number | string>(1);
    const [replicationFactor, setReplicationFactor] = useState<number | string>(1);
    const [customConfigs, setCustomConfigs] = useState<Record<string, string>>({});
    const [formTab, setFormTab] = useState(0);

    // Cluster Form / CRUD
    const [clusterCreateOpen, setClusterCreateOpen] = useState(false);
    const [clusterToEdit, setClusterToEdit] = useState<Cluster | null>(null);
    const [clusterToDelete, setClusterToDelete] = useState<Cluster | null>(null);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const handleRefresh = useCallback(() => {
        setRefreshKey(prev => prev + 1);
        fetchMetadata();
    }, [fetchMetadata]);

    const handleTopicSubmit = useCallback(async () => {
        try {
            const success = await createTopic(topicName, Number(partitions), Number(replicationFactor), customConfigs);
            if (success) {
                setTopicCreateOpen(false);
                handleRefresh();
                setTopicName('');
                setPartitions(1);
                setReplicationFactor(1);
                setCustomConfigs({});
            }
        } catch (err) {
            console.error(err);
        }
    }, [createTopic, topicName, partitions, replicationFactor, customConfigs, handleRefresh]);

    const handleClusterSave = useCallback(async (cluster: any, isEdit: boolean) => {
        await saveCluster(cluster, isEdit);
        setClusterCreateOpen(false);
        setClusterToEdit(null);
    }, [saveCluster]);

    const handleConnect = useCallback(async (cluster: Cluster) => {
        try {
            const success = await connectCluster(cluster.id);
            if (success) setActiveCluster(cluster);
        } catch (error) {
            alert('Connection failed: ' + error);
        }
    }, [connectCluster, setActiveCluster]);

    const handleDeleteCluster = useCallback(async () => {
        if (!clusterToDelete) return;
        setDeleting(true);
        try {
            await deleteCluster(clusterToDelete.id);
            if (activeCluster?.id === clusterToDelete.id) setActiveCluster(null);
            setDeleteOpen(false);
        } catch (error) {
            alert('Failed to delete: ' + error);
        } finally {
            setDeleting(false);
            setClusterToDelete(null);
        }
    }, [deleteCluster, clusterToDelete, activeCluster, setActiveCluster]);

    // Render Sidebar JSX directly to avoid remounting the entire branch
    const sidebarJsx = (
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <Box sx={{
                px: 3,
                py: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderBottom: '1px solid',
                borderColor: alpha(theme.palette.divider, 0.04)
            }}>
                <Box>
                    <Typography variant="caption" fontWeight={900} color="primary.main" sx={{ textTransform: 'uppercase', letterSpacing: '0.15em', display: 'block', mb: 0.5 }}>BROKERS</Typography>
                </Box>
                <Button
                    size="small"
                    variant="outlined"
                    onClick={() => { setClusterToEdit(null); setClusterCreateOpen(true); }}
                    startIcon={<AddIcon sx={{ fontSize: 14 }} />}
                    sx={{
                        borderRadius: 1.5, textTransform: 'uppercase', fontSize: '0.65rem', fontWeight: 900,
                        letterSpacing: '0.05em', px: 1.5, py: 0.5, minWidth: 'auto',
                        borderWidth: '1.5px !important', borderColor: alpha(theme.palette.divider, 0.15), color: 'text.secondary',
                        '&:hover': { borderColor: 'primary.main', bgcolor: alpha(theme.palette.primary.main, 0.04), color: 'primary.main' }
                    }}
                >
                    Add
                </Button>
            </Box>
            <Box sx={{ flex: 1, overflow: 'hidden' }}>
                <ClusterSidebar />
            </Box>
        </Box>
    );

    return (
        <Box sx={{
            height: '100%',
            display: 'flex',
            flexDirection: isMobile ? 'column' : 'row',
            bgcolor: 'background.default',
            overflow: 'hidden'
        }}>
            {/* Show left Sidebar ONLY if there is an active cluster. */}
            {!isMobile && activeCluster && (
                <Box sx={{
                    width: 420, // Increased by 50% (from 280)
                    flexShrink: 0,
                    borderRight: '1px solid',
                    borderColor: 'divider',
                    bgcolor: alpha(theme.palette.background.paper, 0.4),
                    backdropFilter: 'blur(20px)',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column'
                }}>
                    {sidebarJsx}
                </Box>
            )}

            <Box sx={{
                flex: 1,
                minWidth: 0,
                height: '100%',
                overflow: 'auto',
                display: 'flex',
                flexDirection: 'column',
                pt: 3,
                pb: 3,
                pr: 3,
                pl: 1.5, // Specifically tighter towards the sidebar
                gap: 2.5
            }}>
                {isMobile && activeCluster && sidebarJsx}

                {!activeCluster ? (
                    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 3, maxWidth: 1200, mx: 'auto', width: '100%' }}>
                        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2, mt: 1 }}>
                            <Box>
                                <Typography variant="h3" fontWeight={900} sx={{
                                    letterSpacing: '-0.03em',
                                    mb: 1,
                                    background: `linear-gradient(45deg, ${theme.palette.text.primary}, ${theme.palette.primary.main})`,
                                    WebkitBackgroundClip: 'text',
                                    WebkitTextFillColor: 'transparent'
                                }}>
                                    BROKER DIRECTORY
                                </Typography>
                                <Typography color="text.secondary" variant="subtitle1" sx={{ fontWeight: 500 }}>
                                    {clusters.length} Cluster{clusters.length !== 1 ? 's' : ''} Configured. Connect to one to begin session.
                                </Typography>
                            </Box>
                            <Button
                                variant="contained"
                                startIcon={<AddIcon />}
                                onClick={() => { setClusterToEdit(null); setClusterCreateOpen(true); }}
                                sx={{
                                    borderRadius: 2, px: 3, py: 1,
                                    boxShadow: `0 4px 14px ${alpha(theme.palette.primary.main, 0.4)}`,
                                    fontWeight: 700,
                                    '&:hover': {
                                        boxShadow: `0 6px 20px ${alpha(theme.palette.primary.main, 0.5)}`,
                                    }
                                }}
                            >
                                REGISTER BROKER
                            </Button>
                        </Box>

                        {clustersLoading ? (
                            <Box sx={{ display: 'flex', justifyContent: 'center', p: 8 }}><CircularProgress /></Box>
                        ) : clusters.length === 0 ? (
                            <Card sx={{
                                py: 12, px: 4,
                                textAlign: 'center',
                                bgcolor: alpha(theme.palette.background.paper, 0.4),
                                backdropFilter: 'blur(10px)',
                                border: '2px dashed',
                                borderColor: alpha(theme.palette.divider, 0.8),
                                borderRadius: 4,
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                maxWidth: 600,
                                mx: 'auto',
                                mt: 4
                            }}>
                                <Box sx={{
                                    width: 80, height: 80, mb: 3,
                                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                                    color: theme.palette.primary.main,
                                    borderRadius: '50%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}>
                                    <DnsRounded sx={{ fontSize: 40 }} />
                                </Box>
                                <Typography variant="h5" fontWeight={800} sx={{ mb: 1, textTransform: 'uppercase', letterSpacing: '0.05em' }}>NO BROKERS FOUND</Typography>
                                <Typography color="text.secondary" sx={{ mb: 4, maxWidth: 400 }}>
                                    Register a Kafka Cluster to start viewing metrics, exploring topics, and publishing messages seamlessly.
                                </Typography>
                                <Button
                                    variant="contained"
                                    size="large"
                                    startIcon={<AddIcon />}
                                    onClick={() => { setClusterToEdit(null); setClusterCreateOpen(true); }}
                                    sx={{
                                        borderRadius: 2,
                                        px: 4, py: 1.5,
                                        fontWeight: 700,
                                        boxShadow: `0 8px 24px -6px ${alpha(theme.palette.primary.main, 0.4)}`
                                    }}
                                >
                                    REGISTER BROKER FIRST
                                </Button>
                            </Card>
                        ) : (
                            <Grid container spacing={3}>
                                {clusters.map((c: Cluster) => (
                                    <Grid size={{ xs: 12, sm: 6, md: 4 }} key={c.id}>
                                        <ClusterCard
                                            cluster={c}
                                            isActive={false}
                                            isConnecting={connectingId === c.id}
                                            isEditing={false}
                                            onConnectToggle={() => handleConnect(c)}
                                            onEdit={() => { setClusterToEdit(c); setClusterCreateOpen(true); }}
                                            onDelete={(e) => { e.stopPropagation(); setClusterToDelete(c); setDeleteOpen(true); }}
                                        />
                                    </Grid>
                                ))}
                            </Grid>
                        )}
                    </Box>
                ) : (
                    <>
                        <Box sx={{ position: 'relative' }}>
                            <ConnectionHeader
                                clusterName={activeCluster.name}
                                environment={activeCluster.environment}
                                protocol={activeCluster.security_protocol}
                                bootstrap={activeCluster.bootstrap_servers}
                                loading={metadataLoading}
                                onRefresh={handleRefresh}
                            />
                        </Box>
                        <Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                                <Typography variant="overline" sx={{ fontWeight: 900, color: 'text.disabled', letterSpacing: '0.1em' }}>
                                    LIVE INFRASTRUCTURE HEALTH
                                </Typography>
                                <Box sx={{ width: 40, height: 2, bgcolor: alpha(theme.palette.divider, 0.1), borderRadius: 1 }} />
                            </Box>
                            <StatCardsGrid metadata={metadata} loading={metadataLoading} />
                        </Box>
                        <Box sx={{ flex: 1, minHeight: 450, display: 'flex', flexDirection: 'column' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                                <Stack direction="row" spacing={1.5} alignItems="center">
                                    <TopicIcon sx={{ color: 'primary.main', fontSize: 20 }} />
                                    <Typography variant="overline" sx={{ fontWeight: 900, color: 'text.primary', letterSpacing: '0.1em' }}>
                                        TOPICS & PARTITIONING EXPLORER
                                    </Typography>
                                </Stack>
                            </Box>
                            <Card sx={{ flex: 1, borderRadius: 3, border: '1px solid', borderColor: alpha(theme.palette.divider, 0.08), boxShadow: `0 8px 32px -8px ${alpha(theme.palette.common.black, 0.1)}`, overflow: 'hidden', bgcolor: alpha(theme.palette.background.paper, 0.8), backdropFilter: 'blur(10px)' }}>
                                <TopicList paginated={true} defaultPageSize={15} refreshTrigger={refreshKey} onTopicChange={handleRefresh} />
                            </Card>
                        </Box>
                    </>
                )}
            </Box>

            {/* Modals */}
            <TopicFormDialog
                open={topicCreateOpen}
                isEdit={false}
                onClose={() => setTopicCreateOpen(false)}
                onSubmit={handleTopicSubmit}
                selectedTopic={null}
                formTab={formTab}
                onTabChange={setFormTab}
                topicName={topicName}
                onTopicNameChange={setTopicName}
                partitions={partitions}
                onPartitionsChange={setPartitions}
                replicationFactor={replicationFactor}
                onReplicationFactorChange={setReplicationFactor}
                customConfigs={customConfigs}
                onConfigChange={(k, v) => setCustomConfigs(prev => ({ ...prev, [k]: v }))}
                onRemoveConfig={(k) => setCustomConfigs(prev => {
                    const next = { ...prev };
                    delete next[k];
                    return next;
                })}
                saving={topicSaving}
                fetchingConfigs={false}
                newConfigKey=""
                onNewConfigKeyChange={() => { }}
                newConfigValue=""
                onNewConfigValueChange={() => { }}
                onAddAdvancedConfig={() => { }}
            />
            <ClusterModal
                open={clusterCreateOpen}
                onClose={() => { setClusterCreateOpen(false); setClusterToEdit(null); }}
                onSave={handleClusterSave}
                clusterToEdit={clusterToEdit}
            />
            <ClusterDeleteDialog
                open={deleteOpen}
                onClose={() => setDeleteOpen(false)}
                onConfirm={handleDeleteCluster}
                clusterName={clusterToDelete?.name || ''}
                loading={deleting}
            />
        </Box>
    );
};

export default ConnectionView;
