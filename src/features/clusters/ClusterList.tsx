import React, { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Button,
    Card,
    CardContent,
    Chip,
    IconButton,
    TextField,
    MenuItem,
    Stack,
    Tabs,
    Tab,
    InputAdornment,
    CircularProgress,
    Grid,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions
} from '@mui/material';
import {
    Add as AddIcon,
    Settings as SettingsIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    Cable as EmptyIcon,
    Link as ConnectIcon,
    LinkOff as DisconnectIcon,
    Visibility as VisibilityIcon,
    VisibilityOff as VisibilityOffIcon,
    Storage as ClusterIcon
} from '@mui/icons-material';
import { invoke } from '@tauri-apps/api/core';
import { useKafka } from '../../store/KafkaContext';

interface Cluster {
    id: string;
    name: string;
    bootstrap_servers: string;
    environment: string;
    security_protocol: 'Plaintext' | 'Ssl' | 'SaslPlaintext' | 'SaslSsl';
    auth: {
        SaslPlain?: { username: string; password: string };
        SaslScram512?: { username: string; password: string };
    } | 'None';
    color?: string;
}

const ClusterList: React.FC = () => {
    const { activeCluster, setActiveCluster } = useKafka();
    const [clusters, setClusters] = useState<Cluster[]>([]);

    // Form State (Left Column)
    const [editingId, setEditingId] = useState<string | null>(null);
    const [name, setName] = useState('');
    const [env, setEnv] = useState('Dev');
    const [bootstrap, setBootstrap] = useState('');
    const [protocol, setProtocol] = useState<'Plaintext' | 'Ssl' | 'SaslPlaintext' | 'SaslSsl'>('Plaintext');
    const [tabIndex, setTabIndex] = useState(0); // 0 = Standard, 1 = SASL
    const [saslMech, setSaslMech] = useState('SaslScram512');
    const [saslUser, setSaslUser] = useState('');
    const [saslPass, setSaslPass] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [formLoading, setFormLoading] = useState(false);

    // Connection State
    const [connectingClusterId, setConnectingClusterId] = useState<string | null>(null);

    // Deletion State
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
    const [clusterToDelete, setClusterToDelete] = useState<string | null>(null);

    useEffect(() => {
        loadClusters();
    }, []);

    const loadClusters = async () => {
        try {
            const result: Cluster[] = await invoke('get_clusters');
            setClusters(result);
        } catch (error) {
            console.error('Failed to load clusters:', error);
        }
    };

    const resetForm = () => {
        setEditingId(null);
        setName('');
        setEnv('Dev');
        setBootstrap('');
        setProtocol('Plaintext');
        setTabIndex(0);
        setSaslMech('SaslScram512');
        setSaslUser('');
        setSaslPass('');
    };

    const populateForm = (cluster: Cluster) => {
        setEditingId(cluster.id);
        setName(cluster.name);
        setEnv(cluster.environment);
        setBootstrap(cluster.bootstrap_servers);
        setProtocol(cluster.security_protocol);

        // Auth logic
        if (cluster.auth === 'None') {
            setTabIndex(0);
            setSaslMech('SaslScram512');
            setSaslUser('');
            setSaslPass('');
        } else if (typeof cluster.auth === 'object') {
            setTabIndex(1);
            const authKey = Object.keys(cluster.auth)[0];
            setSaslMech(authKey);
            const creds: any = Object.values(cluster.auth)[0];
            setSaslUser(creds?.username || '');
            setSaslPass(creds?.password || '');
        }
    };

    const handleSave = async () => {
        if (!name || !bootstrap) return;
        setFormLoading(true);
        try {
            let authPayload: any = 'None';
            if (tabIndex === 1) {
                const creds = { username: saslUser, password: saslPass };
                if (saslMech === 'SaslPlain') authPayload = { SaslPlain: creds };
                else if (saslMech === 'SaslScram512') authPayload = { SaslScram512: creds };
            }

            const config = {
                id: editingId || Math.random().toString(36).substring(2, 9),
                name,
                bootstrap_servers: bootstrap,
                environment: env,
                security_protocol: protocol,
                auth: authPayload,
                color: undefined // Backend generates if needed
            };

            if (editingId) {
                await invoke('edit_cluster', { config });
            } else {
                await invoke('add_cluster', { config });
            }
            await loadClusters();
            resetForm();
        } catch (error) {
            console.error(error);
            alert('Failed to save cluster: ' + error);
        } finally {
            setFormLoading(false);
        }
    };

    const handleConnect = async (cluster: Cluster) => {
        if (activeCluster?.id === cluster.id) {
            setActiveCluster(null);
        } else {
            setConnectingClusterId(cluster.id);
            try {
                await invoke('connect_cluster', { id: cluster.id });
                setActiveCluster(cluster);
            } catch (error) {
                console.error('Connection failed:', error);
                alert('Connection failed: ' + error);
            } finally {
                setConnectingClusterId(null);
            }
        }
    };

    const handleDeleteClick = (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        setClusterToDelete(id);
        setDeleteConfirmOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!clusterToDelete) return;
        try {
            await invoke('delete_cluster', { id: clusterToDelete });
            await loadClusters();
            if (activeCluster?.id === clusterToDelete) setActiveCluster(null);
            if (editingId === clusterToDelete) resetForm();
        } catch (error) {
            console.error('Failed to delete cluster:', error);
        } finally {
            setDeleteConfirmOpen(false);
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
                            <Typography variant="h6" fontWeight={700}>
                                {editingId ? 'Edit Cluster' : 'Configure Cluster'}
                            </Typography>
                        </Stack>

                        <Stack spacing={2}>
                            <TextField
                                label="Cluster Name"
                                size="small"
                                fullWidth
                                value={name}
                                onChange={e => setName(e.target.value)}
                                placeholder="My Production Cluster"
                            />
                            <TextField
                                label="Environment"
                                size="small"
                                fullWidth
                                value={env}
                                onChange={e => setEnv(e.target.value)}
                                placeholder="Dev, Staging, Prod"
                            />
                            <TextField
                                label="Bootstrap Servers"
                                size="small"
                                fullWidth
                                value={bootstrap}
                                onChange={e => setBootstrap(e.target.value)}
                                placeholder="localhost:9092"
                                helperText="Comma-separated brokers"
                            />
                        </Stack>

                        <Tabs
                            value={tabIndex}
                            onChange={(_, n) => setTabIndex(n)}
                            variant="fullWidth"
                            sx={{ borderBottom: 1, borderColor: 'divider' }}
                        >
                            <Tab label="Standard" sx={{ fontSize: '0.75rem' }} />
                            <Tab label="SASL Auth" sx={{ fontSize: '0.75rem' }} />
                        </Tabs>

                        {tabIndex === 0 && (
                            <TextField
                                select
                                label="Security Protocol"
                                size="small"
                                fullWidth
                                value={protocol}
                                onChange={e => setProtocol(e.target.value as any)}
                            >
                                <MenuItem value="Plaintext">PLAINTEXT</MenuItem>
                                <MenuItem value="Ssl">SSL</MenuItem>
                                <MenuItem value="SaslPlaintext">SASL_PLAINTEXT</MenuItem>
                                <MenuItem value="SaslSsl">SASL_SSL</MenuItem>
                            </TextField>
                        )}

                        {tabIndex === 1 && (
                            <Stack spacing={2}>
                                <TextField
                                    select
                                    label="SASL Mechanism"
                                    size="small"
                                    fullWidth
                                    value={saslMech}
                                    onChange={e => setSaslMech(e.target.value)}
                                >
                                    <MenuItem value="SaslScram512">SCRAM-SHA-512</MenuItem>
                                    <MenuItem value="SaslPlain">PLAIN</MenuItem>
                                </TextField>
                                <TextField
                                    label="Username"
                                    size="small"
                                    fullWidth
                                    value={saslUser}
                                    onChange={e => setSaslUser(e.target.value)}
                                />
                                <TextField
                                    label="Password"
                                    size="small"
                                    type={showPassword ? 'text' : 'password'}
                                    fullWidth
                                    value={saslPass}
                                    onChange={e => setSaslPass(e.target.value)}
                                    InputProps={{
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton
                                                    onClick={() => setShowPassword(!showPassword)}
                                                    edge="end"
                                                    size="small"
                                                >
                                                    {showPassword ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                                                </IconButton>
                                            </InputAdornment>
                                        )
                                    }}
                                />
                            </Stack>
                        )}

                        <Box sx={{ mt: 'auto', pt: 2, display: 'flex', gap: 1 }}>
                            {editingId && (
                                <Button variant="outlined" color="inherit" onClick={resetForm} fullWidth>
                                    Cancel
                                </Button>
                            )}
                            <Button
                                variant="contained"
                                color="primary"
                                onClick={handleSave}
                                disabled={formLoading || !name || !bootstrap}
                                fullWidth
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
                            <Button
                                size="small"
                                startIcon={<AddIcon />}
                                onClick={resetForm}
                                sx={{ display: { xs: 'flex', md: 'none' } }} // Only show on mobile to jump to form? Or maybe just rely on 30% col always visible
                            >
                                New
                            </Button>
                        </Stack>

                        <Box sx={{ flex: 1, overflow: 'auto' }}>
                            {clusters.length === 0 ? (
                                <Stack alignItems="center" justifyContent="center" sx={{ height: '100%', opacity: 0.6, py: 8 }}>
                                    <EmptyIcon sx={{ fontSize: 48, mb: 2, color: 'text.secondary' }} />
                                    <Typography color="text.secondary">No clusters configured.</Typography>
                                    <Typography variant="caption" color="text.disabled">Use the form on the left to add one.</Typography>
                                </Stack>
                            ) : (
                                <Grid container spacing={2}>
                                    {clusters.map(cluster => (
                                        <Grid size={{ xs: 12, lg: 6, xl: 4 }} key={cluster.id}>
                                            <Card variant="outlined" sx={{
                                                position: 'relative',
                                                borderColor: activeCluster?.id === cluster.id ? 'success.main' : undefined,
                                                borderWidth: activeCluster?.id === cluster.id ? 2 : 1,
                                                bgcolor: editingId === cluster.id ? 'action.hover' : undefined
                                            }}>
                                                <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                                                    <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 1 }}>
                                                        <Box>
                                                            <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.5 }}>
                                                                <ClusterIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                                                                <Typography fontWeight={700} variant="subtitle2">{cluster.name}</Typography>
                                                            </Stack>
                                                            <Chip
                                                                label={cluster.environment}
                                                                size="small"
                                                                sx={{ height: 20, fontSize: '0.7rem', borderRadius: 1 }}
                                                            />
                                                        </Box>
                                                        {activeCluster?.id === cluster.id && (
                                                            <Chip
                                                                label="Active"
                                                                color="success"
                                                                size="small"
                                                                sx={{ height: 20, fontSize: '0.7rem' }}
                                                            />
                                                        )}
                                                    </Stack>

                                                    <Typography variant="caption" sx={{ fontFamily: 'monospace', display: 'block', mb: 2, color: 'text.secondary', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                        {cluster.bootstrap_servers}
                                                    </Typography>

                                                    <Stack direction="row" spacing={1} alignItems="center">
                                                        <Button
                                                            size="small"
                                                            variant="contained"
                                                            color={activeCluster?.id === cluster.id ? 'success' : 'primary'}
                                                            startIcon={connectingClusterId === cluster.id ? <CircularProgress size={12} color="inherit" /> : (activeCluster?.id === cluster.id ? <DisconnectIcon /> : <ConnectIcon />)}
                                                            onClick={() => handleConnect(cluster)}
                                                            disabled={connectingClusterId === cluster.id}
                                                            sx={{ flex: 1, fontSize: '0.75rem' }}
                                                        >
                                                            {connectingClusterId === cluster.id ? 'Connecting' : (activeCluster?.id === cluster.id ? 'Connected' : 'Connect')}
                                                        </Button>
                                                        <IconButton size="small" onClick={() => populateForm(cluster)} color={editingId === cluster.id ? 'primary' : 'default'}>
                                                            <EditIcon fontSize="small" />
                                                        </IconButton>
                                                        <IconButton size="small" color="error" onClick={(e) => handleDeleteClick(e, cluster.id)}>
                                                            <DeleteIcon fontSize="small" />
                                                        </IconButton>
                                                    </Stack>
                                                </CardContent>
                                            </Card>
                                        </Grid>
                                    ))}
                                </Grid>
                            )}
                        </Box>
                    </CardContent>
                </Card>
            </Stack>

            {/* Deletion Dialog */}
            <Dialog open={deleteConfirmOpen} onClose={() => setDeleteConfirmOpen(false)}>
                <DialogTitle>Confirm Deletion</DialogTitle>
                <DialogContent>
                    <Typography>Are you sure you want to delete this cluster?</Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteConfirmOpen(false)}>Cancel</Button>
                    <Button onClick={handleConfirmDelete} color="error" variant="contained">Delete</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default ClusterList;
