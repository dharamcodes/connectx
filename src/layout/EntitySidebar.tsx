import React, { useState, useMemo } from 'react';
import {
    Box, Typography, List, IconButton, CircularProgress,
    TextField, InputAdornment, ListItem, ListItemButton,
    ListItemText, ListItemIcon, Collapse, Divider, alpha, useTheme
} from '@mui/material';
import {
    AddRounded as AddIcon,
    SearchRounded as SearchIcon,
    DnsRounded as ClusterIcon,
    TopicRounded as TopicIcon,
    ExpandMoreRounded as ExpandMoreIcon,
    ExpandLessRounded as ExpandLessIcon,
    HubRounded as EntityIcon
} from '@mui/icons-material';
import { useKafka } from '../store/KafkaContext';
import { useClusters } from '../features/clusters/hooks/useClusters';
import { useTopics } from '../features/topics/hooks/useTopics';
import { ClusterSidebarItem } from '../features/clusters/components/ClusterSidebarItem';
import { ClusterModal } from '../features/clusters/components/ClusterModal';
import { ClusterDeleteDialog } from '../features/clusters/components/ClusterDeleteDialog';
import { Cluster } from '../features/clusters/types';
import { useError } from '../components/ErrorBoundary';

const EntitySidebar: React.FC = () => {
    const theme = useTheme();
    const { showError } = useError();
    const {
        activeCluster, setActiveCluster,
        selectedTopic, setSelectedTopic
    } = useKafka();

    const { clusters, loading: clustersLoading, connectingId, connectCluster, deleteCluster, saveCluster } = useClusters();
    const { topics, loading: topicsLoading } = useTopics(activeCluster?.id);

    const [search, setSearch] = useState('');
    const [clustersExpanded, setClustersExpanded] = useState(true);
    const [entitiesExpanded, setEntitiesExpanded] = useState(true);

    const [modalOpen, setModalOpen] = useState(false);
    const [editingCluster, setEditingCluster] = useState<Cluster | null>(null);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [clusterToDelete, setClusterToDelete] = useState<Cluster | null>(null);
    const [deleting, setDeleting] = useState(false);

    const filteredTopics = useMemo(() => {
        return topics.filter(t => t.name.toLowerCase().includes(search.toLowerCase()));
    }, [topics, search]);

    const handleToggleConnect = async (e: React.MouseEvent, cluster: Cluster) => {
        e.stopPropagation();
        if (activeCluster?.id === cluster.id) {
            setActiveCluster(null);
        } else {
            try {
                const success = await connectCluster(cluster.id);
                if (success) setActiveCluster(cluster);
            } catch (error) {
                showError(String(error), 'Connection Failed');
            }
        }
    };

    const handleDelete = async () => {
        if (!clusterToDelete) return;
        setDeleting(true);
        try {
            await deleteCluster(clusterToDelete.id);
            if (activeCluster?.id === clusterToDelete.id) setActiveCluster(null);
            setDeleteOpen(false);
        } catch (error) {
            showError(String(error), 'Delete Failed');
        } finally {
            setDeleting(false);
            setClusterToDelete(null);
        }
    };

    return (
        <Box sx={{
            height: '100%', display: 'flex', flexDirection: 'column',
            bgcolor: 'background.paper', borderRight: '1px solid', borderColor: 'divider'
        }}>
            {/* Header / Brand Mini */}
            <Box sx={{ p: 2, pb: 1, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box sx={{
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                    color: 'primary.main', p: 0.5, borderRadius: 1, display: 'flex'
                }}>
                    <ClusterIcon fontSize="small" />
                </Box>
                <Typography variant="overline" sx={{ fontWeight: 900, color: 'text.primary', letterSpacing: 1.5 }}>
                    Navigator
                </Typography>
            </Box>

            <Box sx={{ px: 1.5, pb: 1 }}>
                <TextField
                    fullWidth
                    placeholder="Search entities..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon sx={{ fontSize: 16, color: 'text.disabled' }} />
                            </InputAdornment>
                        ),
                        sx: { fontSize: '0.75rem', borderRadius: 1.5 }
                    }}
                />
            </Box>

            <Box sx={{ flex: 1, overflow: 'auto' }}>
                {/* ── Clusters Section ── */}
                <Box>
                    <ListItem
                        sx={{ px: 2, py: 0.5, cursor: 'pointer' }}
                        onClick={() => setClustersExpanded(!clustersExpanded)}
                    >
                        <ListItemIcon sx={{ minWidth: 24 }}><ClusterIcon sx={{ fontSize: 16 }} /></ListItemIcon>
                        <ListItemText
                            primary="Clusters"
                            primaryTypographyProps={{ variant: 'overline', fontWeight: 800, color: 'text.secondary' }}
                        />
                        {clustersExpanded ? <ExpandLessIcon fontSize="small" /> : <ExpandMoreIcon fontSize="small" />}
                        <IconButton
                            size="small"
                            onClick={(e) => { e.stopPropagation(); setEditingCluster(null); setModalOpen(true); }}
                            sx={{ ml: 0.5 }}
                        >
                            <AddIcon fontSize="small" />
                        </IconButton>
                    </ListItem>
                    <Collapse in={clustersExpanded}>
                        <List sx={{ py: 0 }}>
                            {clustersLoading ? (
                                <Box sx={{ p: 2, textAlign: 'center' }}><CircularProgress size={16} /></Box>
                            ) : (
                                clusters.map(c => (
                                    <ClusterSidebarItem
                                        key={c.id}
                                        cluster={c}
                                        isActive={activeCluster?.id === c.id}
                                        isConnecting={connectingId === c.id}
                                        onConnectToggle={(e) => handleToggleConnect(e, c)}
                                        onEdit={(e) => { e.stopPropagation(); setEditingCluster(c); setModalOpen(true); }}
                                        onDelete={(e) => { e.stopPropagation(); setClusterToDelete(c); setDeleteOpen(true); }}
                                    />
                                ))
                            )}
                        </List>
                    </Collapse>
                </Box>

                <Divider sx={{ my: 1, opacity: 0.5 }} />

                {/* ── Topics Section ── */}
                <Box>
                    <ListItem
                        sx={{ px: 2, py: 0.5, cursor: 'pointer' }}
                        onClick={() => setEntitiesExpanded(!entitiesExpanded)}
                    >
                        <ListItemIcon sx={{ minWidth: 24 }}><EntityIcon sx={{ fontSize: 16 }} /></ListItemIcon>
                        <ListItemText
                            primary="Topics"
                            primaryTypographyProps={{ variant: 'overline', fontWeight: 800, color: 'text.secondary' }}
                        />
                        {entitiesExpanded ? <ExpandLessIcon fontSize="small" /> : <ExpandMoreIcon fontSize="small" />}
                    </ListItem>
                    <Collapse in={entitiesExpanded}>
                        {!activeCluster ? (
                            <Typography variant="caption" sx={{ px: 4, py: 1, display: 'block', color: 'text.disabled', fontStyle: 'italic' }}>
                                Connect to a cluster...
                            </Typography>
                        ) : topicsLoading ? (
                            <Box sx={{ p: 2, textAlign: 'center' }}><CircularProgress size={16} /></Box>
                        ) : (
                            <List sx={{ py: 0 }}>
                                {filteredTopics.map(t => (
                                    <ListItemButton
                                        key={t.name}
                                        selected={selectedTopic === t.name}
                                        onClick={() => setSelectedTopic(t.name)}
                                        sx={{
                                            py: 0.25, px: 2.5,
                                            '&.Mui-selected': {
                                                bgcolor: alpha(theme.palette.primary.main, 0.08),
                                                borderRight: `2px solid ${theme.palette.primary.main}`
                                            }
                                        }}
                                    >
                                        <ListItemIcon sx={{ minWidth: 24 }}><TopicIcon sx={{ fontSize: 14, color: selectedTopic === t.name ? 'primary.main' : 'text.disabled' }} /></ListItemIcon>
                                        <ListItemText
                                            primary={t.name}
                                            primaryTypographyProps={{
                                                variant: 'body2',
                                                fontSize: '0.75rem',
                                                fontWeight: selectedTopic === t.name ? 700 : 500,
                                                color: selectedTopic === t.name ? 'text.primary' : 'text.secondary',
                                                noWrap: true
                                            }}
                                        />
                                    </ListItemButton>
                                ))}
                            </List>
                        )}
                    </Collapse>
                </Box>
            </Box>

            <ClusterModal
                open={modalOpen}
                onClose={() => setModalOpen(false)}
                onSave={async (c, e) => { await saveCluster(c, e); }}
                clusterToEdit={editingCluster}
            />

            <ClusterDeleteDialog
                open={deleteOpen}
                onClose={() => setDeleteOpen(false)}
                onConfirm={handleDelete}
                clusterName={clusterToDelete?.name || ''}
                loading={deleting}
            />
        </Box>
    );
};

export default EntitySidebar;
