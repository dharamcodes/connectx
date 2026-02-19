import React, { useState, useEffect } from 'react';
import {
    Box,
    Grid,
    Typography,
    Stack,
    Card,
    CardContent,
    alpha,
    Divider,
    CircularProgress,
    IconButton
} from '@mui/material';
import {
    Topic as TopicIcon,
    Storage as ClusterIcon,
    BarChart as MetricsIcon,
    Security as SecurityIcon,
    Assessment as SummaryIcon,
    Refresh as RefreshIcon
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
        <Box sx={{ display: 'flex', height: '100%', overflow: 'hidden' }}>
            {/* Sidebar Column (Adaptive Width) */}
            <Box sx={{
                width: { xs: '100%', md: '260px' },
                minWidth: { md: '260px' },
                height: { xs: 'auto', md: '100%' },
                borderRight: 1,
                borderColor: 'divider',
                bgcolor: 'background.paper'
            }}>
                <ClusterSidebar />
            </Box>

            {/* Main Content Column */}
            <Box sx={{ flex: 1, height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden', bgcolor: 'background.default' }}>
                {!activeCluster ? (
                    <Box sx={{
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        alignItems: 'center',
                        p: 4,
                        textAlign: 'center'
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
                        <Typography variant="h6" fontWeight={700} gutterBottom>No Active Connection</Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 360 }}>
                            Select a cluster from the sidebar/connect dialog to view details.
                        </Typography>
                    </Box>
                ) : (
                    <Box sx={{ p: { xs: 2, md: 3 }, height: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}>
                        {/* Detail Cards and Header Container */}
                        <Box sx={{ flex: '0 0 auto', display: 'flex', flexDirection: 'column' }}>
                            {/* Summary Header */}
                            <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Box>
                                    <Typography variant="h5" sx={{
                                        fontWeight: 700,
                                        letterSpacing: '-0.01em',
                                        color: 'text.primary',
                                        lineHeight: 1,
                                        mb: 0.5
                                    }}>
                                        {activeCluster.name}
                                    </Typography>
                                    <Stack direction="row" spacing={1} alignItems="center">
                                        <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ letterSpacing: '0.5px' }}>
                                            OPERATIONAL HUB
                                        </Typography>
                                        <Typography variant="caption" sx={{ color: 'text.disabled' }}>•</Typography>
                                        <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ letterSpacing: '0.5px' }}>
                                            {activeCluster.environment.toUpperCase()}
                                        </Typography>
                                    </Stack>
                                </Box>
                                <IconButton
                                    onClick={handleRefresh}
                                    disabled={loading}
                                    sx={{
                                        bgcolor: (theme) => alpha(theme.palette.primary.main, 0.1),
                                        '&:hover': { bgcolor: (theme) => alpha(theme.palette.primary.main, 0.2) }
                                    }}
                                >
                                    <RefreshIcon />
                                </IconButton>
                            </Box>

                            {/* Detail Cards */}
                            <Grid container spacing={2} sx={{ mb: 2.5, flex: 1 }}>
                                {[
                                    {
                                        label: 'Active Topics',
                                        value: loading ? <CircularProgress size={16} /> : metadata?.topic_count ?? '...',
                                        icon: <TopicIcon />,
                                        color: 'primary.main',
                                        bgcolor: 'primary.light'
                                    },
                                    {
                                        label: 'Cluster Health',
                                        value: loading ? <CircularProgress size={16} /> : metadata?.cluster_state ?? 'Unknown',
                                        icon: <SummaryIcon />,
                                        color: metadata?.cluster_state === 'Healthy' ? 'success.main' : 'warning.main',
                                        bgcolor: metadata?.cluster_state === 'Healthy' ? 'success.light' : 'warning.light'
                                    },
                                    {
                                        label: 'Infrastructure',
                                        value: loading ? <CircularProgress size={16} /> : metadata?.mode ?? 'Detecting...',
                                        icon: <MetricsIcon />,
                                        color: 'warning.main',
                                        bgcolor: 'warning.light'
                                    },
                                    {
                                        label: 'Auth Policy',
                                        value: activeCluster.security_protocol,
                                        icon: <SecurityIcon />,
                                        color: 'info.main',
                                        bgcolor: 'info.light'
                                    },
                                ].map((card, idx) => (
                                    <Grid size={{ xs: 12, sm: 6, md: 3 }} key={idx} sx={{ height: '100%' }}>
                                        <Card sx={{ height: '100%', position: 'relative', display: 'flex', alignItems: 'center' }}>
                                            <CardContent sx={{ p: 2, width: '100%', '&:last-child': { pb: 2 } }}>
                                                <Stack direction="row" spacing={2} alignItems="center">
                                                    <Box sx={{
                                                        p: 1,
                                                        borderRadius: 1.5,
                                                        bgcolor: (theme) => alpha(theme.palette.text.primary, 0.04), // Neutral background for icon
                                                        color: card.color,
                                                        display: 'flex',
                                                        '& .MuiSvgIcon-root': { fontSize: '1.2rem' }
                                                    }}>
                                                        {card.icon}
                                                    </Box>
                                                    <Box>
                                                        <Typography variant="caption" sx={{
                                                            fontSize: '0.65rem',
                                                            fontWeight: 700,
                                                            textTransform: 'uppercase',
                                                            color: 'text.secondary',
                                                            letterSpacing: 0.5,
                                                            display: 'block',
                                                            mb: 0.25
                                                        }}>
                                                            {card.label}
                                                        </Typography>
                                                        <Typography variant="h6" fontWeight={700} sx={{ lineHeight: 1.2 }}>{card.value}</Typography>
                                                    </Box>
                                                </Stack>
                                            </CardContent>
                                        </Card>
                                    </Grid>
                                ))}
                            </Grid>

                            <Divider sx={{ mb: 0 }} />
                        </Box>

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
        </Box>
    );
};

export default ConnectionView;
