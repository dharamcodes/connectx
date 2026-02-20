import React, { useState } from 'react';
import {
    Box, Typography, List, IconButton, CircularProgress, Button
} from '@mui/material';
import { AddRounded as AddIcon } from '@mui/icons-material';
import { useKafka } from '../../store/KafkaContext';
import { Cluster } from './types';
import { useClusters } from './hooks/useClusters';
import { ClusterSidebarItem } from './components/ClusterSidebarItem';
import { ClusterModal } from './components/ClusterModal';
import { ClusterDeleteDialog } from './components/ClusterDeleteDialog';

const ClusterSidebar: React.FC = () => {
    const { activeCluster, setActiveCluster } = useKafka();
    const { clusters, loading, connectingId, connectCluster, deleteCluster, saveCluster } = useClusters();

    const [modalOpen, setModalOpen] = useState(false);
    const [editingCluster, setEditingCluster] = useState<Cluster | null>(null);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [clusterToDelete, setClusterToDelete] = useState<Cluster | null>(null);
    const [deleting, setDeleting] = useState(false);

    const handleToggleConnect = async (e: React.MouseEvent, cluster: Cluster) => {
        e.stopPropagation();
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
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: 'background.paper' }}>
            <Box sx={{ p: { xs: 1.5, sm: 2 }, pb: { xs: 1, sm: 1.5 }, borderBottom: 1, borderColor: 'divider', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                    <Typography variant="h6" fontWeight={800} sx={{ lineHeight: 1.2, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'primary.main' }}>Clusters</Typography>
                    <Typography variant="caption" sx={{ letterSpacing: '0.05em', color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.58rem', fontWeight: 600 }}>Available Environments</Typography>
                </Box>
                <IconButton size="small" color="primary" onClick={() => { setEditingCluster(null); setModalOpen(true); }} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 1, width: 28, height: 28, '&:hover': { borderColor: 'primary.main' } }}><AddIcon sx={{ fontSize: 16 }} /></IconButton>
            </Box>

            <List sx={{ flex: 1, overflow: 'auto', py: 0 }}>
                {loading ? (
                    <Box sx={{ p: 4, textAlign: 'center' }}><CircularProgress size={24} /></Box>
                ) : clusters.length === 0 ? (
                    <Box sx={{ p: 4, textAlign: 'center', opacity: 0.5 }}>
                        <Typography variant="body2">No clusters configured</Typography>
                        <Button variant="text" size="small" startIcon={<AddIcon />} onClick={() => { setEditingCluster(null); setModalOpen(true); }} sx={{ mt: 1 }}>Add New</Button>
                    </Box>
                ) : (
                    clusters.map((c) => (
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

export default ClusterSidebar;
