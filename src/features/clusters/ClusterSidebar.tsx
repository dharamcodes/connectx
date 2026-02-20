import React, { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    List,
    ListItemButton,
    ListItemText,
    ListItemIcon,
    Chip,
    IconButton,
    CircularProgress,
    alpha,
    Stack,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    Tabs,
    Tab,
    MenuItem,
    InputAdornment
} from '@mui/material';
import {
    Storage as ClusterIcon,
    Link as ConnectIcon,
    LinkOff as DisconnectIcon,
    Add as AddIcon,
    Visibility as VisibilityIcon,
    VisibilityOff as VisibilityOffIcon,
    Edit as EditIcon,
    Delete as DeleteIcon
} from '@mui/icons-material';
import { invoke } from '@tauri-apps/api/core';
import { useKafka } from '../../store/KafkaContext';

interface Cluster {
    id: string;
    name: string;
    bootstrap_servers: string;
    environment: string;
    security_protocol: string;
    auth?: any;
    color?: string;
}

const ClusterSidebar: React.FC = () => {
    const { activeCluster, setActiveCluster } = useKafka();
    const [clusters, setClusters] = useState<Cluster[]>([]);
    const [loading, setLoading] = useState(false);
    const [connectingId, setConnectingId] = useState<string | null>(null);

    // Modal State
    const [modalOpen, setModalOpen] = useState(false);
    const [editingCluster, setEditingCluster] = useState<Cluster | null>(null);

    // Delete State
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
    const [clusterToDelete, setClusterToDelete] = useState<Cluster | null>(null);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        loadClusters();
    }, []);

    const loadClusters = async () => {
        setLoading(true);
        try {
            const result: Cluster[] = await invoke('get_clusters');
            setClusters(result);
        } catch (error) {
            console.error('Failed to load clusters:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleToggleConnect = async (e: React.MouseEvent, cluster: Cluster) => {
        e.stopPropagation();
        if (activeCluster?.id === cluster.id) {
            setActiveCluster(null);
        } else {
            setConnectingId(cluster.id);
            try {
                await invoke('connect_cluster', { id: cluster.id });
                setActiveCluster(cluster);
            } catch (error) {
                console.error('Connection failed:', error);
                alert('Connection failed: ' + error);
            } finally {
                setConnectingId(null);
            }
        }
    };

    const handleOpenAdd = () => {
        setEditingCluster(null);
        setModalOpen(true);
    };

    const handleOpenEdit = (e: React.MouseEvent, cluster: Cluster) => {
        e.stopPropagation();
        setEditingCluster(cluster);
        setModalOpen(true);
    };

    const handleConfirmDeleteClick = (e: React.MouseEvent, cluster: Cluster) => {
        e.stopPropagation();
        setClusterToDelete(cluster);
        setDeleteConfirmOpen(true);
    };

    const handleDelete = async () => {
        if (!clusterToDelete) return;
        setDeleting(true);
        try {
            await invoke('delete_cluster', { id: clusterToDelete.id });
            if (activeCluster?.id === clusterToDelete.id) {
                setActiveCluster(null);
            }
            loadClusters();
            setDeleteConfirmOpen(false);
        } catch (error) {
            console.error('Failed to delete cluster:', error);
            alert('Failed to delete cluster: ' + error);
        } finally {
            setDeleting(false);
            setClusterToDelete(null);
        }
    };

    const handleSaveSuccess = () => {
        setModalOpen(false);
        loadClusters();
    };

    return (
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: 'background.paper' }}>
            <Box sx={{ p: 2.5, pb: 2, borderBottom: 1, borderColor: 'divider', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                    <Typography variant="h6" fontWeight={800} sx={{
                        lineHeight: 1.2,
                        textTransform: 'uppercase',
                        letterSpacing: '0.06em',
                        color: 'primary.main',
                    }}>Clusters</Typography>
                    <Typography variant="caption" sx={{ letterSpacing: '0.05em', color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.58rem', fontWeight: 600 }}>Available Environments</Typography>
                </Box>
                <IconButton
                    size="small"
                    color="primary"
                    onClick={handleOpenAdd}
                    sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 1, width: 28, height: 28, '&:hover': { borderColor: 'primary.main' } }}
                >
                    <AddIcon sx={{ fontSize: 16 }} />
                </IconButton>
            </Box>

            <List sx={{ flex: 1, overflow: 'auto', py: 0 }}>
                {loading ? (
                    <Box sx={{ p: 4, textAlign: 'center' }}>
                        <CircularProgress size={24} />
                    </Box>
                ) : clusters.length === 0 ? (
                    <Box sx={{ p: 4, textAlign: 'center', opacity: 0.5 }}>
                        <Typography variant="body2">No clusters configured</Typography>
                        <Button
                            variant="text"
                            size="small"
                            startIcon={<AddIcon />}
                            onClick={handleOpenAdd}
                            sx={{ mt: 1 }}
                        >
                            Add New
                        </Button>
                    </Box>
                ) : (
                    clusters.map((cluster) => {
                        const isActive = activeCluster?.id === cluster.id;
                        const isConnecting = connectingId === cluster.id;

                        return (
                            <ListItemButton
                                key={cluster.id}
                                selected={isActive}
                                onClick={() => isActive ? null : handleToggleConnect(new MouseEvent('click') as any, cluster)}
                                sx={{
                                    py: 1.25,
                                    px: 2,
                                    borderBottom: '1px solid',
                                    borderColor: 'divider',
                                    borderLeft: isActive ? '3px solid' : '3px solid transparent',
                                    borderLeftColor: isActive ? 'primary.main' : 'transparent',
                                    transition: 'all 0.15s ease',
                                    '&.Mui-selected': {
                                        bgcolor: (theme) => alpha(theme.palette.primary.main, 0.06),
                                        '&:hover': {
                                            bgcolor: (theme) => alpha(theme.palette.primary.main, 0.1),
                                        }
                                    }
                                }}
                            >
                                <ListItemIcon sx={{ minWidth: 32 }}>
                                    <ClusterIcon color={isActive ? "primary" : "disabled"} sx={{ fontSize: 20 }} />
                                </ListItemIcon>
                                <ListItemText
                                    primary={
                                        <Stack direction="row" alignItems="center" spacing={0.75}>
                                            <Typography variant="body2" fontWeight={600} sx={{ color: isActive ? 'primary.main' : 'text.primary', fontSize: '0.82rem' }}>
                                                {cluster.name}
                                            </Typography>
                                            <Chip
                                                label={cluster.environment}
                                                size="small"
                                                sx={{
                                                    height: 16,
                                                    fontSize: '0.55rem',
                                                    fontWeight: 700,
                                                    bgcolor: isActive ? 'primary.main' : 'action.hover',
                                                    color: isActive ? 'white' : 'text.secondary',
                                                    letterSpacing: '0.03em',
                                                }}
                                            />
                                        </Stack>
                                    }
                                    secondary={cluster.bootstrap_servers.split(',')[0]}
                                    secondaryTypographyProps={{
                                        variant: 'caption',
                                        sx: { fontFamily: 'monospace', opacity: 0.5, fontSize: '0.68rem' }
                                    }}
                                />
                                <Stack direction="row" spacing={0}>
                                    <IconButton
                                        size="small"
                                        onClick={(e) => handleOpenEdit(e, cluster)}
                                        sx={{ opacity: 0.3, '&:hover': { opacity: 1, color: 'primary.main' } }}
                                    >
                                        <EditIcon sx={{ fontSize: 16 }} />
                                    </IconButton>
                                    <IconButton
                                        size="small"
                                        onClick={(e) => handleConfirmDeleteClick(e, cluster)}
                                        sx={{ opacity: 0.3, '&:hover': { opacity: 1, color: 'error.main' } }}
                                    >
                                        <DeleteIcon sx={{ fontSize: 16 }} />
                                    </IconButton>
                                    <IconButton
                                        size="small"
                                        onClick={(e) => handleToggleConnect(e, cluster)}
                                        color={isActive ? "success" : "default"}
                                        disabled={isConnecting}
                                        sx={{
                                            bgcolor: isActive ? alpha('#10b981', 0.1) : 'transparent',
                                            '&:hover': {
                                                bgcolor: isActive ? alpha('#10b981', 0.2) : (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'
                                            }
                                        }}
                                    >
                                        {isConnecting ? <CircularProgress size={16} /> :
                                            isActive ? <DisconnectIcon sx={{ fontSize: 18 }} /> : <ConnectIcon sx={{ fontSize: 18 }} />}
                                    </IconButton>
                                </Stack>
                            </ListItemButton>
                        );
                    })
                )}
            </List>



            {/* Integration of the Cluster Modal */}
            <ClusterModal
                open={modalOpen}
                onClose={() => setModalOpen(false)}
                onSuccess={handleSaveSuccess}
                clusterToEdit={editingCluster}
            />

            {/* Delete Confirmation Dialog */}
            <Dialog
                open={deleteConfirmOpen}
                onClose={() => !deleting && setDeleteConfirmOpen(false)}
            >
                <DialogTitle sx={{ fontWeight: 800 }}>Delete Cluster?</DialogTitle>
                <DialogContent sx={{ p: 3, bgcolor: (theme) => alpha(theme.palette.background.default, 0.4) }}>
                    <Typography variant="body2">
                        Are you sure you want to remove <strong>{clusterToDelete?.name}</strong> from your configuration?
                    </Typography>
                    <Typography variant="caption" color="error.main" sx={{ display: 'block', mt: 1, fontWeight: 700 }}>
                        This action will also disconnect you if currently active.
                    </Typography>
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={() => setDeleteConfirmOpen(false)} disabled={deleting}>Cancel</Button>
                    <Button
                        onClick={handleDelete}
                        color="error"
                        variant="contained"
                        disabled={deleting}
                        startIcon={deleting ? <CircularProgress size={16} color="inherit" /> : <DeleteIcon />}
                    >
                        {deleting ? 'Deleting...' : 'Delete Cluster'}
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
    const initialAuthType = clusterToEdit?.auth && typeof clusterToEdit.auth === 'object'
        ? (Object.keys(clusterToEdit.auth)[0] || 'SaslScram512')
        : 'None';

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
    const [bootstrap, setBootstrap] = useState(clusterToEdit?.bootstrap_servers || '');
    const [protocol, setProtocol] = useState<'Plaintext' | 'Ssl' | 'SaslPlaintext' | 'SaslSsl'>(clusterToEdit?.security_protocol as any || 'Plaintext');
    const [saslMech, setSaslMech] = useState(initialAuthType === 'None' ? 'SaslScram512' : initialAuthType);
    const [saslUser, setSaslUser] = useState(getCreds().user);
    const [saslPass, setSaslPass] = useState(getCreds().pass);

    useEffect(() => {
        if (open) {
            // Reset state when opening for a new cluster
            if (!clusterToEdit) {
                setName('');
                setBootstrap('');
                setEnv('Dev');
                setProtocol('Plaintext');
                setTabIndex(0);
                setSaslUser('');
                setSaslPass('');
            } else {
                setName(clusterToEdit.name);
                setBootstrap(clusterToEdit.bootstrap_servers);
                setEnv(clusterToEdit.environment);
                setProtocol(clusterToEdit.security_protocol as any);
                const authType = clusterToEdit.auth && typeof clusterToEdit.auth === 'object'
                    ? (Object.keys(clusterToEdit.auth)[0] || 'SaslScram512')
                    : 'None';
                setTabIndex(authType === 'None' ? 0 : 1);
                setSaslMech(authType === 'None' ? 'SaslScram512' : authType);
                const creds = getCreds();
                setSaslUser(creds.user);
                setSaslPass(creds.pass);
            }
        }
    }, [open, clusterToEdit]);

    const handleSave = async () => {
        if (!name || !bootstrap) return;
        setLoading(true);
        try {
            let authPayload: any = 'None';
            if (tabIndex === 1) {
                const creds = { username: saslUser, password: saslPass };
                if (saslMech === 'SaslPlain') {
                    authPayload = { SaslPlain: creds };
                } else if (saslMech === 'SaslScram512') {
                    authPayload = { SaslScram512: creds };
                }
            }

            const config = {
                id: clusterToEdit?.id || Math.random().toString(36).substring(2, 9),
                name,
                bootstrap_servers: bootstrap,
                environment: env,
                security_protocol: protocol,
                auth: authPayload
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
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle sx={{ fontWeight: 800 }}>{clusterToEdit ? 'Edit Cluster' : 'Add New Cluster'}</DialogTitle>
            <DialogContent sx={{ p: 4, bgcolor: (theme) => alpha(theme.palette.background.default, 0.4) }}>
                <Tabs value={tabIndex} onChange={(_, v) => setTabIndex(v)} sx={{ mb: 2 }}>
                    <Tab label="Security" />
                    <Tab label="Authentication" />
                </Tabs>
                <Stack spacing={2} sx={{ mt: 1 }}>
                    <TextField label="Display Name" fullWidth value={name} onChange={e => setName(e.target.value)} />
                    <TextField label="Bootstrap Servers" fullWidth value={bootstrap} onChange={e => setBootstrap(e.target.value)} placeholder="localhost:9092" />
                    <TextField label="Environment" fullWidth value={env} onChange={e => setEnv(e.target.value)} />

                    {tabIndex === 0 && (
                        <TextField select label="Protocol" fullWidth value={protocol} onChange={e => setProtocol(e.target.value as any)}>
                            <MenuItem value="Plaintext">PLAINTEXT</MenuItem>
                            <MenuItem value="Ssl">SSL</MenuItem>
                            <MenuItem value="SaslPlaintext">SASL_PLAINTEXT</MenuItem>
                            <MenuItem value="SaslSsl">SASL_SSL</MenuItem>
                        </TextField>
                    )}

                    {tabIndex === 1 && (
                        <>
                            <TextField select label="Mechanism" fullWidth value={saslMech} onChange={e => setSaslMech(e.target.value)}>
                                <MenuItem value="SaslScram512">SCRAM-SHA-512</MenuItem>
                                <MenuItem value="SaslPlain">PLAIN</MenuItem>
                            </TextField>
                            <TextField label="Username" fullWidth value={saslUser} onChange={e => setSaslUser(e.target.value)} />
                            <TextField
                                label="Password"
                                type={showPassword ? 'text' : 'password'}
                                fullWidth
                                value={saslPass}
                                onChange={e => setSaslPass(e.target.value)}
                                InputProps={{
                                    endAdornment: (
                                        <InputAdornment position="end">
                                            <IconButton onClick={() => setShowPassword(!showPassword)}>
                                                {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                                            </IconButton>
                                        </InputAdornment>
                                    )
                                }}
                            />
                        </>
                    )}
                </Stack>
            </DialogContent>
            <DialogActions sx={{ p: 3 }}>
                <Button onClick={onClose}>Cancel</Button>
                <Button onClick={handleSave} variant="contained" disabled={loading || !name || !bootstrap}>
                    {loading ? <CircularProgress size={24} /> : clusterToEdit ? 'Save Changes' : 'Add Cluster'}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default ClusterSidebar;
