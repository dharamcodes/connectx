import React, { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Button,
    Grid,
    Card,
    CardContent,
    Chip,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    MenuItem,
    Stack,
    Tabs,
    Tab,
    InputAdornment,
    CircularProgress
} from '@mui/material';
import {
    Add as AddIcon,
    Settings as SettingsIcon,
    Delete as DeleteIcon,
    Cable as EmptyIcon,
    Link as ConnectIcon,
    LinkOff as DisconnectIcon,
    Visibility as VisibilityIcon,
    VisibilityOff as VisibilityOffIcon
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
    const [modalOpen, setModalOpen] = useState(false);
    const [editingCluster, setEditingCluster] = useState<Cluster | null>(null);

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

    const handleSaveSuccess = () => {
        loadClusters();
        setModalOpen(false);
        setEditingCluster(null);
    };

    const [connectingClusterId, setConnectingClusterId] = useState<string | null>(null);

    const handleConnect = async (cluster: Cluster) => {
        if (activeCluster?.id === cluster.id) {
            setActiveCluster(null);
        } else {
            setConnectingClusterId(cluster.id);
            try {
                // Verify connection with backend
                await invoke('connect_cluster', { id: cluster.id });
                // If successful, set as active
                setActiveCluster(cluster);
            } catch (error) {
                console.error('Connection failed:', error);
                alert('Connection failed: ' + error);
            } finally {
                setConnectingClusterId(null);
            }
        }
    };

    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
    const [clusterToDelete, setClusterToDelete] = useState<string | null>(null);

    const handleDelete = (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        setClusterToDelete(id);
        setDeleteConfirmOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!clusterToDelete) return;

        try {
            await invoke('delete_cluster', { id: clusterToDelete });
            await loadClusters(); // Ensure we await this

            if (activeCluster?.id === clusterToDelete) {
                setActiveCluster(null);
            }
        } catch (error) {
            console.error('Failed to delete cluster:', error);
            alert('Failed to delete cluster: ' + error);
        } finally {
            setDeleteConfirmOpen(false);
            setClusterToDelete(null);
        }
    };

    const openAddModal = () => {
        setEditingCluster(null);
        setModalOpen(true);
    };

    const openEditModal = (cluster: Cluster) => {
        setEditingCluster(cluster);
        setModalOpen(true);
    };

    return (
        <Box>
            <Stack direction="row" justifyContent="space-between" alignItems="flex-end" sx={{ mb: 4 }}>
                <Box>
                    <Typography variant="h4" sx={{
                        mb: 1,
                        fontWeight: 800,
                        background: 'linear-gradient(135deg, #4299E1 0%, #63B3ED 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        backgroundClip: 'text'
                    }}>
                        Kafka Clusters
                    </Typography>
                    <Typography variant="body1" color="text.secondary">Manage your Kafka cluster connections</Typography>
                </Box>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={openAddModal}
                    sx={{ py: 1, px: 3 }}
                >
                    Add Cluster
                </Button>
            </Stack>

            {clusters.length === 0 ? (
                <Card sx={{
                    p: 8,
                    textAlign: 'center',
                    borderStyle: 'dashed',
                    borderWidth: 2,
                    bgcolor: 'transparent'
                }}>
                    <EmptyIcon sx={{ fontSize: 64, color: 'text.muted', mb: 2, opacity: 0.5 }} />
                    <Typography variant="h5" sx={{ mb: 1 }}>No Clusters Configured</Typography>
                    <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                        Start by adding your first Kafka cluster connection.
                    </Typography>
                    <Button variant="outlined" onClick={openAddModal}>
                        Configure New Cluster
                    </Button>
                </Card>
            ) : (
                <Grid container spacing={3}>
                    {clusters.map(cluster => (
                        <Grid size={{ xs: 12, sm: 6, lg: 4 }} key={cluster.id}>
                            <Card sx={{
                                position: 'relative',
                                height: '100%',
                                borderColor: activeCluster?.id === cluster.id ? 'success.main' : 'rgba(0,0,0,0.08)',
                                borderWidth: activeCluster?.id === cluster.id ? 2 : 1,
                                '&:hover': { borderColor: activeCluster?.id === cluster.id ? 'success.main' : 'primary.main' }
                            }}>
                                <Box sx={{
                                    position: 'absolute',
                                    top: 16,
                                    right: 16,
                                    width: 10,
                                    height: 10,
                                    borderRadius: '50%',
                                    bgcolor: activeCluster?.id === cluster.id ? '#10b981' : '#cbd5e1',
                                    boxShadow: activeCluster?.id === cluster.id ? '0 0 8px #10b981' : 'none'
                                }} />
                                <CardContent sx={{ p: 3 }}>
                                    <Chip
                                        label={cluster.environment}
                                        size="small"
                                        sx={{ mb: 2, fontWeight: 700, borderRadius: 1 }}
                                    />
                                    <Typography variant="h6" sx={{ mb: 0.5 }}>{cluster.name}</Typography>
                                    <Typography variant="body2" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
                                        {cluster.bootstrap_servers}
                                    </Typography>

                                    <Stack direction="row" spacing={1} sx={{ mt: 3, justifyContent: 'space-between', alignItems: 'center' }}>
                                        <Button
                                            size="small"
                                            variant={activeCluster?.id === cluster.id ? "outlined" : "contained"}
                                            startIcon={
                                                connectingClusterId === cluster.id ? <CircularProgress size={16} color="inherit" /> :
                                                    activeCluster?.id === cluster.id ? <DisconnectIcon /> : <ConnectIcon />
                                            }
                                            onClick={() => handleConnect(cluster)}
                                            color={activeCluster?.id === cluster.id ? "success" : "primary"}
                                            disabled={connectingClusterId === cluster.id}
                                        >
                                            {connectingClusterId === cluster.id ? "Connecting..." :
                                                activeCluster?.id === cluster.id ? "Connected" : "Connect"}
                                        </Button>
                                        <Box>
                                            <IconButton size="small" onClick={() => openEditModal(cluster)}><SettingsIcon fontSize="small" /></IconButton>
                                            <IconButton size="small" color="error" onClick={(e) => handleDelete(e, cluster.id)}><DeleteIcon fontSize="small" /></IconButton>
                                        </Box>
                                    </Stack>
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            )}

            {modalOpen && (
                <ClusterModal
                    open={modalOpen}
                    onClose={() => setModalOpen(false)}
                    onSuccess={handleSaveSuccess}
                    clusterToEdit={editingCluster}
                />
            )}

            <Dialog
                open={deleteConfirmOpen}
                onClose={() => setDeleteConfirmOpen(false)}
            >
                <DialogTitle>Confirm Deletion</DialogTitle>
                <DialogContent>
                    <Typography>
                        Are you sure you want to delete this cluster? This action cannot be undone.
                    </Typography>
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={() => setDeleteConfirmOpen(false)} color="inherit">
                        Cancel
                    </Button>
                    <Button onClick={handleConfirmDelete} color="error" variant="contained">
                        Delete
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

interface ClusterModalProps {
    open: boolean;
    onClose: () => void;
    onSuccess: () => void;
    clusterToEdit: Cluster | null;
}

const ClusterModal: React.FC<ClusterModalProps> = ({ open, onClose, onSuccess, clusterToEdit }) => {
    // Determine initial state from potentially nested backend object
    // Backend Auth is { SaslPlain: { ... } } or 'None'
    const initialAuthType = clusterToEdit?.auth && typeof clusterToEdit.auth === 'object'
        ? (Object.keys(clusterToEdit.auth)[0] || 'SaslScram512')
        : 'None';

    // Helper to extract credentials safely
    const getCreds = () => {
        if (clusterToEdit?.auth && typeof clusterToEdit.auth === 'object') {
            const authObj: any = Object.values(clusterToEdit.auth)[0];
            return { user: authObj?.username || '', pass: authObj?.password || '' };
        }
        return { user: '', pass: '' };
    };

    const [tabIndex, setTabIndex] = useState(initialAuthType === 'None' ? 0 : 1);
    const [name, setName] = useState(clusterToEdit?.name || '');
    const [env, setEnv] = useState<string>(clusterToEdit?.environment || 'Dev');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    // Common fields
    const [bootstrap, setBootstrap] = useState(clusterToEdit?.bootstrap_servers || '');
    const [protocol, setProtocol] = useState<'Plaintext' | 'Ssl' | 'SaslPlaintext' | 'SaslSsl'>(clusterToEdit?.security_protocol || 'Plaintext');

    // SASL
    const [saslMech, setSaslMech] = useState(initialAuthType === 'None' ? 'SaslScram512' : initialAuthType);
    const [saslUser, setSaslUser] = useState(getCreds().user);
    const [saslPass, setSaslPass] = useState(getCreds().pass);

    const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
        setTabIndex(newValue);
    };

    const handleSave = async () => {
        if (!name || !bootstrap) return;
        setLoading(true);
        try {
            // Construct backend-compliant object
            let authPayload: any = 'None';
            if (tabIndex === 1) {
                // SASL mode
                const creds = { username: saslUser, password: saslPass };
                if (saslMech === 'SaslPlain') {
                    authPayload = { SaslPlain: creds };
                } else if (saslMech === 'SaslScram512') {
                    authPayload = { SaslScram512: creds };
                }
            }

            // Map UI protocol to backend enum if needed (frontend uses same strings now)

            const config = {
                id: clusterToEdit?.id || Math.random().toString(36).substring(2, 9),
                name,
                bootstrap_servers: bootstrap,
                environment: env,
                security_protocol: protocol,
                auth: authPayload,
                color: clusterToEdit?.color // Preserve or generate? Null is fine.
            };

            if (clusterToEdit) {
                await invoke('edit_cluster', { config });
            } else {
                await invoke('add_cluster', { config });
            }
            onSuccess();
        } catch (error) {
            console.error(error);
            alert('Failed to save cluster: ' + error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            fullWidth
            maxWidth="md"
            PaperProps={{
                sx: {
                    bgcolor: (theme) => theme.palette.mode === 'dark' ? '#0B1120' : 'background.paper',
                    backgroundImage: 'none',
                    border: (theme) => theme.palette.mode === 'dark' ? '1px solid rgba(255,255,255,0.1)' : 'none',
                    boxShadow: (theme) => theme.palette.mode === 'dark' ? '0 25px 50px -12px rgba(0, 0, 0, 0.5)' : undefined
                }
            }}
        >
            <DialogTitle sx={{ fontWeight: 700, pb: 0, pt: 3, px: 3 }}>
                {clusterToEdit ? 'Edit Cluster Configuration' : 'Configure New Cluster'}
            </DialogTitle>
            <DialogContent sx={{ mt: 1 }}>
                <Tabs value={tabIndex} onChange={handleTabChange} sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
                    <Tab label="PLAINTEXT / SSL" />
                    <Tab label="SASL Authentication" />
                </Tabs>

                <Stack spacing={3}>
                    {/* Common Fields */}
                    <Stack direction="row" spacing={2}>
                        <TextField
                            label="Cluster Name"
                            fullWidth
                            value={name}
                            onChange={e => setName(e.target.value)}
                            placeholder="e.g. Production Cluster"
                        />
                        <TextField
                            label="Environment"
                            sx={{ minWidth: 150 }}
                            value={env}
                            onChange={e => setEnv(e.target.value)}
                            placeholder="e.g. Staging"
                        />
                    </Stack>

                    <TextField
                        label="Bootstrap Servers"
                        fullWidth
                        value={bootstrap}
                        onChange={e => setBootstrap(e.target.value)}
                        placeholder="localhost:9092, broker2:9092"
                        helperText="Comma-separated list of brokers"
                    />

                    {/* Standard Tab */}
                    {tabIndex === 0 && (
                        <TextField
                            select
                            label="Security Protocol"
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

                    {/* SASL/SCRAM Tab */}
                    {tabIndex === 1 && (
                        <>
                            <TextField
                                select
                                label="SASL Mechanism"
                                fullWidth
                                value={saslMech}
                                onChange={e => setSaslMech(e.target.value)}
                            >
                                <MenuItem value="SaslScram512">SCRAM-SHA-512</MenuItem>
                                <MenuItem value="SaslPlain">PLAIN</MenuItem>
                            </TextField>
                            <Stack direction="row" spacing={2}>
                                <TextField
                                    label="Username"
                                    fullWidth
                                    value={saslUser}
                                    onChange={e => setSaslUser(e.target.value)}
                                />
                                <TextField
                                    label="Password"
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
                                                >
                                                    {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                                                </IconButton>
                                            </InputAdornment>
                                        )
                                    }}
                                />
                            </Stack>
                        </>
                    )}
                </Stack>
            </DialogContent>
            <DialogActions sx={{
                p: 3,
                bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(0,0,0,0.2)' : 'transparent',
                borderTop: (theme) => theme.palette.mode === 'dark' ? '1px solid rgba(255,255,255,0.05)' : 'none'
            }}>
                <Button onClick={onClose} color="inherit">Cancel</Button>
                <Button
                    variant="contained"
                    onClick={handleSave}
                    disabled={loading || !name || !bootstrap}
                    sx={{ px: 4 }}
                >
                    {clusterToEdit ? 'Save Changes' : 'Add Cluster'}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default ClusterList;
