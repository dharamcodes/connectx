import React, { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Stack,
    IconButton,
    Chip,
    alpha,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    Select,
    MenuItem,
    FormControl
} from '@mui/material';
import {
    Refresh as RefreshIcon,
    CloudQueue as CloudIcon,
    Storage as ClusterIcon
} from '@mui/icons-material';
import ClusterMetrics from './components/ClusterMetrics';
import { invoke } from '@tauri-apps/api/core';

import { useKafka } from '../../store/KafkaContext';

interface Cluster {
    id: string;
    name: string;
    bootstrap_servers: string;
    environment: string;
}

const Dashboard: React.FC = () => {
    const { activeCluster, setActiveCluster } = useKafka();
    // Removed unused time states
    const [lastRefresh, setLastRefresh] = useState(new Date());
    const [clusters, setClusters] = useState<Cluster[]>([]);
    const [isConnectOpen, setIsConnectOpen] = useState(false);
    const [selectedBrokerId, setSelectedBrokerId] = useState<string>('');

    useEffect(() => {
        if (activeCluster) {
            setSelectedBrokerId(activeCluster.id);
        }
    }, [activeCluster]);

    useEffect(() => {
        // Auto-refresh every 30 seconds
        const interval = setInterval(() => {
            setLastRefresh(new Date());
        }, 30000);
        return () => clearInterval(interval);
    }, []);

    const fetchClusters = async () => {
        try {
            const list = await invoke('get_clusters') as Cluster[];
            setClusters(list);
        } catch (error) {
            console.error('Failed to fetch clusters:', error);
        }
    };

    const handleOpenConnect = () => {
        fetchClusters();
        setIsConnectOpen(true);
    };

    const handleConnectClick = () => {
        const broker = clusters.find(c => c.id === selectedBrokerId);
        if (broker) {
            setActiveCluster(broker);
            setLastRefresh(new Date());
            setIsConnectOpen(false); // Close on success
        }
    };

    const handleDisconnect = () => {
        setActiveCluster(null);
        setSelectedBrokerId('');
        setIsConnectOpen(false);
    };

    const isConnected = activeCluster?.id === selectedBrokerId;
    const clusterName = activeCluster?.name || 'No Cluster';

    return (
        <Stack direction="column" sx={{
            height: '100%',
            overflow: 'hidden',
            p: { xs: 1.5, md: 2, lg: 2 }
        }}>
            {/* Header */}
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5, flexShrink: 0 }}>
                <Box>
                    <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 0.5 }}>
                        <Chip
                            label={clusterName}
                            size="small"
                            sx={{
                                fontWeight: 700,
                                height: 22,
                                fontSize: '0.75rem',
                                bgcolor: (theme) => alpha(theme.palette.primary.main, 0.1),
                                borderColor: 'transparent',
                                color: 'primary.main'
                            }}
                        />
                    </Stack>
                    <Typography variant="caption" color="text.secondary">
                        Updated: {lastRefresh.toLocaleTimeString()}
                    </Typography>
                </Box>

                <Stack direction="row" spacing={1.5} alignItems="center">
                    <Button
                        variant="contained"
                        startIcon={<CloudIcon />}
                        onClick={handleOpenConnect}
                        color={activeCluster ? "success" : "inherit"}
                        sx={{
                            height: 36,
                            px: 2,
                            fontWeight: 700,
                            letterSpacing: '0.5px',
                            textTransform: 'uppercase',
                            fontSize: '0.75rem',
                            ...(!activeCluster && {
                                bgcolor: (theme) => alpha(theme.palette.text.primary, 0.1),
                                color: 'text.primary',
                                '&:hover': { bgcolor: (theme) => alpha(theme.palette.text.primary, 0.15) }
                            })
                        }}
                    >
                        {activeCluster ? "Connected" : "Connect"}
                    </Button>

                    <IconButton
                        size="small"
                        onClick={() => setLastRefresh(new Date())}
                        sx={{
                            border: 1,
                            borderColor: 'divider',
                            width: 36,
                            height: 36,
                            borderRadius: 1
                        }}
                    >
                        <RefreshIcon fontSize="small" />
                    </IconButton>
                </Stack>
            </Stack>

            {/* Cluster Metrics Content */}
            <Box sx={{ flex: 1, overflow: 'hidden', minHeight: 0 }}>
                <ClusterMetrics timeRange="1h" />
            </Box>

            {/* Connection Dialog */}
            <Dialog
                open={isConnectOpen}
                onClose={() => setIsConnectOpen(false)}
                maxWidth={false}
                PaperProps={{
                    sx: {
                        width: '340px',
                        borderRadius: 3,
                        p: 1.5
                    }
                }}
            >
                <DialogTitle sx={{ fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px', fontSize: '0.9rem', px: 1, pb: 1.5 }}>
                    Broker Connection
                </DialogTitle>
                <DialogContent sx={{ px: 1, pb: 0.5 }}>
                    <Stack spacing={2.5}>
                        <Box>
                            <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', mb: 1, display: 'block', letterSpacing: '0.5px' }}>
                                SELECT TARGET CLUSTER
                            </Typography>
                            <FormControl fullWidth size="small">
                                <Select
                                    value={selectedBrokerId}
                                    onChange={(e) => setSelectedBrokerId(e.target.value as string)}
                                    displayEmpty
                                    sx={{ borderRadius: 1.5 }}
                                >
                                    <MenuItem value="" disabled>Choose a cluster...</MenuItem>
                                    {clusters.map((cluster) => (
                                        <MenuItem key={cluster.id} value={cluster.id}>
                                            <Stack direction="row" alignItems="center" spacing={1.5}>
                                                <ClusterIcon fontSize="small" sx={{ opacity: 0.7 }} />
                                                <Box>
                                                    <Typography variant="body2" fontWeight={700}>{cluster.name}</Typography>
                                                    <Typography variant="caption" sx={{ fontSize: '0.65rem', opacity: 0.6 }}>{cluster.environment.toUpperCase()}</Typography>
                                                </Box>
                                            </Stack>
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Box>

                        <Button
                            fullWidth
                            variant="contained"
                            color={isConnected ? "success" : "inherit"}
                            disabled={!selectedBrokerId || isConnected}
                            onClick={handleConnectClick}
                            sx={{
                                py: 1.2,
                                borderRadius: 1.5,
                                fontWeight: 800,
                                textTransform: 'uppercase',
                                letterSpacing: '1px',
                                ...(!isConnected && {
                                    bgcolor: (theme: any) => alpha(theme.palette.text.primary, 0.1),
                                    color: 'text.primary',
                                    '&:hover': { bgcolor: (theme: any) => alpha(theme.palette.text.primary, 0.15) }
                                })
                            }}
                        >
                            {isConnected ? "Connected" : "Connect"}
                        </Button>

                        {activeCluster && (
                            <Button
                                fullWidth
                                variant="outlined"
                                color="error"
                                onClick={handleDisconnect}
                                sx={{
                                    py: 1,
                                    borderRadius: 1.5,
                                    fontWeight: 800,
                                    textTransform: 'uppercase',
                                    letterSpacing: '1px',
                                    borderWidth: 2,
                                    '&:hover': { borderWidth: 2 }
                                }}
                            >
                                Disconnect
                            </Button>
                        )}
                    </Stack>
                </DialogContent>
            </Dialog>
        </Stack>
    );
};

export default Dashboard;
