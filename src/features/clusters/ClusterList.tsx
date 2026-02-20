import React, { useState } from 'react';
import {
    Box, Typography, Card, CardContent, Stack, Button, Grid
} from '@mui/material';
import { SettingsRounded as SettingsIcon, AddRounded as AddIcon, CableRounded as EmptyIcon } from '@mui/icons-material';
import { useKafka } from '../../store/KafkaContext';
import { Cluster, INITIAL_FORM_STATE } from './types';
import { useClusters } from './hooks/useClusters';
import { ClusterForm } from './components/ClusterForm';
import { ClusterCard } from './components/ClusterCard';
import { ClusterDeleteDialog } from './components/ClusterDeleteDialog';

const ClusterList: React.FC = () => {
    const { activeCluster, setActiveCluster } = useKafka();
    const { clusters, loading, connectingId, connectCluster, deleteCluster, saveCluster } = useClusters();

    // Form Local State
    const [editingId, setEditingId] = useState<string | null>(null);
    const [form, setForm] = useState(INITIAL_FORM_STATE);
    const [showPassword, setShowPassword] = useState(false);
    const [formLoading, setFormLoading] = useState(false);

    // Delete State
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [clusterToDelete, setClusterToDelete] = useState<string | null>(null);

    const resetForm = () => {
        setEditingId(null);
        setForm(INITIAL_FORM_STATE);
    };

    const populateForm = (cluster: Cluster) => {
        setEditingId(cluster.id);
        const authType = cluster.auth && typeof cluster.auth === 'object'
            ? (Object.keys(cluster.auth)[0] || 'SaslScram512')
            : 'None';

        let user = '', pass = '';
        if (cluster.auth && typeof cluster.auth === 'object') {
            const authObj: any = Object.values(cluster.auth)[0];
            user = authObj?.username || '';
            pass = authObj?.password || '';
        }

        setForm({
            name: cluster.name,
            env: cluster.environment,
            bootstrap: cluster.bootstrap_servers,
            protocol: cluster.security_protocol as any,
            tabIndex: authType === 'None' ? 0 : 1,
            saslMech: authType === 'None' ? 'SaslScram512' : authType,
            saslUser: user,
            saslPass: pass,
        });
    };

    const handleSave = async () => {
        if (!form.name || !form.bootstrap) return;
        setFormLoading(true);
        try {
            let authPayload: any = 'None';
            if (form.tabIndex === 1) {
                const creds = { username: form.saslUser, password: form.saslPass };
                if (form.saslMech === 'SaslPlain') authPayload = { SaslPlain: creds };
                else if (form.saslMech === 'SaslScram512') authPayload = { SaslScram512: creds };
            }

            const config: Cluster = {
                id: editingId || Math.random().toString(36).substring(2, 9),
                name: form.name,
                bootstrap_servers: form.bootstrap,
                environment: form.env,
                security_protocol: form.protocol,
                auth: authPayload
            };

            await saveCluster(config, !!editingId);
            resetForm();
        } catch (error) {
            alert('Failed to save cluster: ' + error);
        } finally {
            setFormLoading(false);
        }
    };

    const handleConnectToggle = async (cluster: Cluster) => {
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
        try {
            await deleteCluster(clusterToDelete);
            if (activeCluster?.id === clusterToDelete) setActiveCluster(null);
            if (editingId === clusterToDelete) resetForm();
            setDeleteOpen(false);
        } catch (error) {
            alert('Failed to delete: ' + error);
        } finally {
            setClusterToDelete(null);
        }
    };

    return (
        <Box sx={{ height: '100%', overflow: 'hidden', p: { xs: 1.5, sm: 2, md: 2.5 }, display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: { xs: 2, md: 2.5 } }}>

            {/* Left Column (30%) - Form */}
            <Stack spacing={2} sx={{ flex: { md: '0 0 30%' }, minWidth: 0, overflow: 'auto' }}>
                <Card sx={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                        <Stack direction="row" alignItems="center" spacing={1}>
                            <SettingsIcon sx={{ color: 'primary.main' }} />
                            <Typography variant="h6" fontWeight={700}>{editingId ? 'Edit Cluster' : 'Configure Cluster'}</Typography>
                        </Stack>

                        <ClusterForm
                            {...form}
                            onNameChange={v => setForm(f => ({ ...f, name: v }))}
                            onEnvChange={v => setForm(f => ({ ...f, env: v }))}
                            onBootstrapChange={v => setForm(f => ({ ...f, bootstrap: v }))}
                            onProtocolChange={v => setForm(f => ({ ...f, protocol: v }))}
                            onTabIndexChange={v => setForm(f => ({ ...f, tabIndex: v }))}
                            onSaslMechChange={v => setForm(f => ({ ...f, saslMech: v }))}
                            onSaslUserChange={v => setForm(f => ({ ...f, saslUser: v }))}
                            onSaslPassChange={v => setForm(f => ({ ...f, saslPass: v }))}
                            showPassword={showPassword}
                            onShowPasswordToggle={() => setShowPassword(!showPassword)}
                        />

                        <Box sx={{ mt: 'auto', pt: 2, display: 'flex', gap: 1 }}>
                            {editingId && <Button variant="outlined" color="inherit" onClick={resetForm} fullWidth>Cancel</Button>}
                            <Button
                                variant="contained" color="primary" onClick={handleSave}
                                disabled={formLoading || !form.name || !form.bootstrap} fullWidth
                                startIcon={editingId ? <SettingsIcon /> : <AddIcon />}
                            >
                                {editingId ? 'Save Changes' : 'Add Cluster'}
                            </Button>
                        </Box>
                    </CardContent>
                </Card>
            </Stack>

            {/* Right Column (70%) - Cluster List */}
            <Stack spacing={2} sx={{ flex: { md: '0 0 70%' }, minWidth: 0, overflow: 'auto' }}>
                <Card sx={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
                    <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', p: { xs: 1.5, md: 2 } }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                            <Box>
                                <Typography variant="subtitle1" fontWeight={700}>Kafka Clusters</Typography>
                                <Typography variant="caption" color="text.secondary">Manage your connections</Typography>
                            </Box>
                        </Stack>

                        <Box sx={{ flex: 1, overflow: 'auto' }}>
                            {clusters.length === 0 && !loading ? (
                                <Stack alignItems="center" justifyContent="center" sx={{ height: '100%', opacity: 0.6, py: 8 }}>
                                    <EmptyIcon sx={{ fontSize: 48, mb: 2, color: 'text.secondary' }} />
                                    <Typography color="text.secondary">No clusters configured.</Typography>
                                    <Typography variant="caption" color="text.disabled">Use the form on the left to add one.</Typography>
                                </Stack>
                            ) : (
                                <Grid container spacing={2}>
                                    {clusters.map(c => (
                                        <Grid size={{ xs: 12, lg: 6, xl: 4 }} key={c.id}>
                                            <ClusterCard
                                                cluster={c}
                                                isActive={activeCluster?.id === c.id}
                                                isEditing={editingId === c.id}
                                                isConnecting={connectingId === c.id}
                                                onConnectToggle={() => handleConnectToggle(c)}
                                                onEdit={() => populateForm(c)}
                                                onDelete={() => { setClusterToDelete(c.id); setDeleteOpen(true); }}
                                            />
                                        </Grid>
                                    ))}
                                </Grid>
                            )}
                        </Box>
                    </CardContent>
                </Card>
            </Stack>

            <ClusterDeleteDialog
                open={deleteOpen}
                onClose={() => setDeleteOpen(false)}
                onConfirm={handleDelete}
                clusterName={clusters.find(c => c.id === clusterToDelete)?.name || ''}
                loading={false}
            />
        </Box>
    );
};

export default ClusterList;
