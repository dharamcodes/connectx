import React, { useState, useEffect } from 'react';
import {
    Box,
    Grid,
    Typography,
    Stack,
    Card,
    CardContent,
    alpha,
    CircularProgress,
    IconButton,
    Drawer,
    useMediaQuery,
    useTheme
} from '@mui/material';
import {
    Topic as TopicIcon,
    Storage as ClusterIcon,
    BarChart as MetricsIcon,
    Security as SecurityIcon,
    Assessment as SummaryIcon,
    Refresh as RefreshIcon,
    Menu as MenuIcon
} from '@mui/icons-material';
import { invoke } from '@tauri-apps/api/core';
import ClusterSidebar from '../clusters/ClusterSidebar';
import TopicList from '../topics/TopicList';
import { useKafka } from '../../store/KafkaContext';

interface ConnectionCluster {
    id: string;
    name: string;
    bootstrap_servers: string;
    environment: string;
    security_protocol: string;
}

interface ClusterMetadata {
    cluster_id: string;
    kafka_version: string;
    mode: 'ZooKeeper' | 'KRaft';
    controller_id: number | null;
    uptime_seconds: number;
    broker_count: number;
    topic_count: number;
    partition_count: number;
    consumer_group_count: number;
    cluster_state: 'Healthy' | 'Degraded' | 'Critical';
    offline_partitions: number;
    under_replicated_partitions: number;
    active_controller_changes: number;
    isr_shrink_events: number;
    isr_expand_events: number;
    default_replication_factor: number;
    auto_topic_creation_enabled: boolean;
    unclean_leader_election_enabled: boolean;
    log_retention_hours: number;
    message_format_version: string;
}

const ConnectionView: React.FC = () => {
    const { activeCluster } = useKafka() as { activeCluster: ConnectionCluster | null };
    const [metadata, setMetadata] = useState<ClusterMetadata | null>(null);
    const [loading, setLoading] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));

    useEffect(() => {
        if (activeCluster) {
            fetchMetadata();
        } else {
            setMetadata(null);
        }
    }, [activeCluster]);

    const fetchMetadata = async () => {
        if (!activeCluster) return;
        setLoading(true);
        try {
            const data: ClusterMetadata = await invoke('get_cluster_metadata', { clusterId: activeCluster.id });
            setMetadata(data);
        } catch (error) {
            console.error('Failed to fetch cluster metadata:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleRefresh = () => {
        setRefreshKey(prev => prev + 1);
        fetchMetadata();
    };

    return (
        <Box sx={{
            display: 'flex',
            height: '100%',
            overflow: 'hidden',
            flexDirection: { xs: 'column', md: 'row' },
            p: { xs: 1.5, sm: 2, md: 2.5 },
            gap: { xs: 2, md: 2.5 },
            bgcolor: 'background.default'
        }}>
            {/* Left Column (30%) - Sidebar */}
            {isMobile ? (
                <>
                    <IconButton
                        onClick={() => setSidebarOpen(true)}
                        sx={{
                            position: 'fixed', bottom: 16, right: 16, zIndex: 1000,
                            bgcolor: 'primary.main', color: 'white', '&:hover': { bgcolor: 'primary.dark' },
                            boxShadow: 3
                        }}
                    >
                        <MenuIcon />
                    </IconButton>
                    <Drawer
                        open={sidebarOpen}
                        onClose={() => setSidebarOpen(false)}
                        variant="temporary"
                        sx={{
                            '& .MuiDrawer-paper': {
                                width: 280,
                                boxSizing: 'border-box',
                                bgcolor: 'background.paper',
                            }
                        }}
                    >
                        <ClusterSidebar />
                    </Drawer>
                </>
            ) : (
                <Box sx={{
                    flex: '0 0 30%',
                    minWidth: 320,
                    height: '100%',
                    border: `1px solid`,
                    borderColor: 'divider',
                    borderRadius: 1,
                    bgcolor: 'background.paper',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column'
                }}>
                    <ClusterSidebar />
                </Box>
            )}

            {/* Right Column (70%) - Main Content */}
            <Box sx={{
                flex: 1,
                minWidth: 0,
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
                gap: 2
            }}>
                {!activeCluster ? (
                    <Card sx={{
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        alignItems: 'center',
                        textAlign: 'center',
                        border: '1px dashed',
                        borderColor: 'divider',
                        bgcolor: alpha(theme.palette.primary.main, 0.02)
                    }}>
                        <Box sx={{
                            p: 3,
                            borderRadius: '50%',
                            bgcolor: (theme) => alpha(theme.palette.primary.main, 0.05),
                            mb: 2,
                            border: '1px dashed',
                            borderColor: (theme) => alpha(theme.palette.primary.main, 0.3)
                        }}>
                            <ClusterIcon sx={{ fontSize: 48, color: 'primary.main', opacity: 0.7 }} />
                        </Box>
                        <Typography variant="h6" fontWeight={700} sx={{
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em',
                            color: '#6366F1',
                        }} gutterBottom>No Active Connection</Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 360 }}>
                            Select a cluster from the sidebar to view detailed metadata and topic management.
                        </Typography>
                    </Card>
                ) : (
                    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}>
                        {/* Header & Stats Container */}
                        <Card>
                            <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                {/* Header Row */}
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <Stack direction="row" alignItems="center" spacing={1.5}>
                                        <Box sx={{
                                            p: 0.75, borderRadius: 1,
                                            bgcolor: alpha(theme.palette.primary.main, 0.1),
                                            color: 'primary.main', display: 'flex'
                                        }}>
                                            <ClusterIcon sx={{ fontSize: 20 }} />
                                        </Box>
                                        <Box>
                                            <Typography variant="h5" sx={{ color: 'primary.main', lineHeight: 1.2, mb: 0.25 }}>
                                                {activeCluster.name}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>
                                                {activeCluster.environment} · {activeCluster.security_protocol} · {activeCluster.bootstrap_servers.split(',')[0]}
                                            </Typography>
                                        </Box>
                                    </Stack>
                                    <IconButton
                                        size="small"
                                        onClick={handleRefresh}
                                        disabled={loading}
                                        sx={{ border: `1px solid`, borderColor: 'divider', borderRadius: 1, width: 32, height: 32 }}
                                    >
                                        {loading ? <CircularProgress size={14} /> : <RefreshIcon sx={{ fontSize: 16 }} />}
                                    </IconButton>
                                </Box>

                                {/* Stat Cards Grid */}
                                <Grid container spacing={1.5}>
                                    {[
                                        {
                                            label: 'Topics',
                                            value: loading ? '…' : (metadata?.topic_count ?? '—'),
                                            icon: <TopicIcon sx={{ fontSize: 16 }} />,
                                            color: '#818CF8',
                                            borderColor: 'rgba(129,140,248,0.4)',
                                        },
                                        {
                                            label: 'Health',
                                            value: loading ? '…' : (metadata?.cluster_state ?? '—'),
                                            icon: <SummaryIcon sx={{ fontSize: 16 }} />,
                                            color: metadata?.cluster_state === 'Healthy' ? '#10B981' : '#FBBF24',
                                            borderColor: metadata?.cluster_state === 'Healthy' ? 'rgba(16,185,129,0.4)' : 'rgba(251,191,36,0.4)',
                                        },
                                        {
                                            label: 'Brokers',
                                            value: loading ? '…' : (metadata?.broker_count ?? '—'),
                                            icon: <MetricsIcon sx={{ fontSize: 16 }} />,
                                            color: '#FBBF24',
                                            borderColor: 'rgba(251,191,36,0.35)',
                                        },
                                        {
                                            label: 'Partitions',
                                            value: loading ? '…' : (metadata?.partition_count ?? '—'),
                                            icon: <SecurityIcon sx={{ fontSize: 16 }} />,
                                            color: '#38BDF8',
                                            borderColor: 'rgba(56,189,248,0.35)',
                                        },
                                    ].map((card, idx) => (
                                        <Grid size={{ xs: 6, sm: 3 }} key={idx}>
                                            <Box sx={{
                                                p: 1.5,
                                                borderRadius: 1,
                                                border: '1px solid',
                                                borderColor: 'divider',
                                                borderLeft: `3px solid ${card.color}`,
                                                bgcolor: alpha(card.color, 0.02)
                                            }}>
                                                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
                                                    <Box sx={{ color: card.color, display: 'flex' }}>{card.icon}</Box>
                                                    <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.6rem' }}>
                                                        {card.label}
                                                    </Typography>
                                                </Stack>
                                                <Typography variant="h6" sx={{ color: card.color, fontWeight: 800, lineHeight: 1 }}>
                                                    {card.value}
                                                </Typography>
                                            </Box>
                                        </Grid>
                                    ))}
                                </Grid>
                            </CardContent>
                        </Card>

                        {/* Topics Table Integration */}
                        <Box sx={{ flex: 1, minHeight: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                            <TopicList
                                paginated={true}
                                defaultPageSize={10}
                                refreshTrigger={refreshKey}
                                onTopicChange={handleRefresh}
                            />
                        </Box>
                    </Box>
                )}
            </Box>
        </Box >
    );
};

export default ConnectionView;
