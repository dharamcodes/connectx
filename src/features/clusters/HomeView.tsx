import React, { useState } from 'react';
import {
    Box, Typography, Grid, Button, alpha, useTheme, Card,
    CircularProgress
} from '@mui/material';
import {
    AddRounded as AddIcon,
    DnsRounded as ClusterIcon,
} from '@mui/icons-material';
import { useKafka } from '../../store/KafkaContext';
import { useClusters } from './hooks/useClusters';
import { ClusterCard } from './components/ClusterCard';
import { ClusterModal } from './components/ClusterModal';
import { ClusterDeleteDialog } from './components/ClusterDeleteDialog';
import { Cluster } from './types';

const HomeView: React.FC = () => {
    const theme = useTheme();
    const { activeCluster, setActiveCluster } = useKafka();
    const { clusters, loading, connectingId, connectCluster, deleteCluster, saveCluster } = useClusters();

    const [modalOpen, setModalOpen] = useState(false);
    const [editingCluster, setEditingCluster] = useState<Cluster | null>(null);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [clusterToDelete, setClusterToDelete] = useState<Cluster | null>(null);
    const [deleting, setDeleting] = useState(false);

    const handleToggleConnect = async (cluster: Cluster) => {
        if (activeCluster?.id === cluster.id) {
            setActiveCluster(null);
        } else {
            try {
                const success = await connectCluster(cluster.id);
                if (success) setActiveCluster(cluster);
            } catch (error) {
                alert('Connection failed: ' + error);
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
            alert('Failed to delete: ' + error);
        } finally {
            setDeleting(false);
            setClusterToDelete(null);
        }
    };

    return (
        <Box sx={{
            height: '100%', overflow: 'auto', p: 3,
            display: 'flex', flexDirection: 'column', gap: 3,
            position: 'relative', zIndex: 1
        }}>
            {/* Header Section */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4, mt: 1 }}>
                <Box>
                    <Typography variant="h3" fontWeight={900} sx={{
                        letterSpacing: '-0.03em',
                        mb: 1,
                        background: `linear-gradient(45deg, ${theme.palette.text.primary}, ${theme.palette.primary.main})`,
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent'
                    }}>
                        Your Clusters
                    </Typography>
                    <Typography color="text.secondary" variant="subtitle1" sx={{ fontWeight: 500 }}>
                        Manage and monitor your Kafka infrastructure from a single pane of glass.
                    </Typography>
                </Box>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => { setEditingCluster(null); setModalOpen(true); }}
                    sx={{
                        borderRadius: 2, px: 3, py: 1,
                        boxShadow: `0 4px 14px ${alpha(theme.palette.primary.main, 0.4)}`,
                        fontWeight: 700,
                        '&:hover': {
                            boxShadow: `0 6px 20px ${alpha(theme.palette.primary.main, 0.5)}`,
                        }
                    }}
                >
                    Add Cluster
                </Button>
            </Box>

            {/* Cluster Grid */}
            {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                    <CircularProgress />
                </Box>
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
                        <ClusterIcon sx={{ fontSize: 40 }} />
                    </Box>
                    <Typography variant="h5" fontWeight={800} sx={{ mb: 1 }}>No clusters configured</Typography>
                    <Typography color="text.secondary" sx={{ mb: 4, maxWidth: 400 }}>
                        Connect your first Kafka cluster to get started monitoring, exploring messages, and managing your infrastructure.
                    </Typography>
                    <Button
                        variant="contained"
                        size="large"
                        startIcon={<AddIcon />}
                        onClick={() => { setEditingCluster(null); setModalOpen(true); }}
                        sx={{
                            borderRadius: 2,
                            px: 4, py: 1.5,
                            fontWeight: 700,
                            boxShadow: `0 8px 24px -6px ${alpha(theme.palette.primary.main, 0.4)}`
                        }}
                    >
                        Add Your First Cluster
                    </Button>
                </Card>
            ) : (
                <Grid container spacing={3}>
                    {clusters.map((c) => (
                        <Grid size={{ xs: 12, sm: 6, lg: 4, xl: 3 }} key={c.id}>
                            <ClusterCard
                                cluster={c}
                                isActive={activeCluster?.id === c.id}
                                isConnecting={connectingId === c.id}
                                isEditing={false}
                                onConnectToggle={() => handleToggleConnect(c)}
                                onEdit={() => { setEditingCluster(c); setModalOpen(true); }}
                                onDelete={() => { setClusterToDelete(c); setDeleteOpen(true); }}
                            />
                        </Grid>
                    ))}
                </Grid>
            )}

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

export default HomeView;
