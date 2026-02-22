import React, { useState, useCallback } from 'react';
import {
    Box, Typography, List, CircularProgress, Button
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

    const handleToggleConnect = useCallback(async (e: React.MouseEvent, cluster: Cluster) => {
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
    }, [activeCluster, setActiveCluster, connectCluster]);

    const handleEditItem = useCallback((e: React.MouseEvent, cluster: Cluster) => {
        e.stopPropagation();
        setEditingCluster(cluster);
        setModalOpen(true);
    }, []);

    const handleDeleteItem = useCallback((e: React.MouseEvent, cluster: Cluster) => {
        e.stopPropagation();
        setClusterToDelete(cluster);
        setDeleteOpen(true);
    }, []);

    const handleDelete = useCallback(async () => {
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
    }, [clusterToDelete, deleteCluster, activeCluster, setActiveCluster]);

    return (
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: 'transparent' }}>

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
                            onConnectToggle={handleToggleConnect}
                            onEdit={handleEditItem}
                            onDelete={handleDeleteItem}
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
