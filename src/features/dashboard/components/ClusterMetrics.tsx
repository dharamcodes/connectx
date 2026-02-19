import React, { useState, useEffect } from 'react';
import { Card, CardContent, Typography, Box, Grid, Chip, alpha, LinearProgress, CircularProgress, Stack, Divider } from '@mui/material';
import {
    TrendingUp,
    TrendingDown
} from '@mui/icons-material';
import { clusterApi } from '../../../services/clusterApi';
import { ClusterMetadata } from '../../../types/clusterTypes';
import { AreaChart, Area, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

import { useKafka } from '../../../store/KafkaContext'; // Add import

interface ClusterMetricsProps {
    timeRange?: string;
}

const ClusterMetrics: React.FC<ClusterMetricsProps> = ({ timeRange = '1h' }) => {
    const { activeCluster, metricsHistory } = useKafka(); // Use metricsHistory from context
    const [metadata, setMetadata] = useState<ClusterMetadata | null>(null);
    const [loading, setLoading] = useState(true);

    // Dynamic time range configuration parser
    const rangeConfig = React.useMemo(() => {
        const match = timeRange.match(/^(\d+)([mhdw])$/);
        if (match) {
            const value = parseInt(match[1]);
            const unit = match[2];

            let duration = 0;
            let format = 'HH:mm';

            switch (unit) {
                case 'm': duration = value * 60 * 1000; break;
                case 'h': duration = value * 60 * 60 * 1000; break;
                case 'd':
                    duration = value * 24 * 60 * 60 * 1000;
                    format = value >= 1 ? 'MM-DD HH:mm' : 'HH:mm';
                    break;
                case 'w':
                    duration = value * 7 * 24 * 60 * 60 * 1000;
                    format = 'MM-DD';
                    break;
            }

            return { duration, format };
        }
        return { duration: 60 * 60 * 1000, format: 'HH:mm' };
    }, [timeRange]);

    // Derive chart data from persistent history
    const metricsData = React.useMemo(() => {
        return metricsHistory.map(point => {
            const date = new Date(point.timestamp);
            const timeStr = rangeConfig.format === 'HH:mm'
                ? `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}:${date.getSeconds().toString().padStart(2, '0')}` // Added seconds for live feel
                : `${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;

            return {
                time: timeStr,
                ...point
            };
        });
    }, [metricsHistory, rangeConfig.format]);

    // Calculate trend for the small chart
    const trendData = React.useMemo(() => {
        // Take last 20 points for the sparkline
        return metricsHistory.slice(-20).map(m => ({ value: m.throughput }));
    }, [metricsHistory]);

    const trendPercent = React.useMemo(() => {
        if (metricsHistory.length < 2) return 0;
        const current = metricsHistory[metricsHistory.length - 1].throughput;
        const prev = metricsHistory[metricsHistory.length - 2].throughput;
        if (prev === 0) return 0;
        return ((current - prev) / prev) * 100;
    }, [metricsHistory]);

    useEffect(() => {
        const fetchMetadata = async () => {
            if (!activeCluster) {
                setMetadata(null);
                setLoading(false);
                return;
            }

            setLoading(true);
            try {
                // Use activeCluster.id instead of hardcoded 'production'
                // Note: Ensure your backend supports fetching by ID, or map it if needed.
                // For now assuming existing getClusterMetadata takes an ID or name.
                const data = await clusterApi.getClusterMetadata(activeCluster.id);
                setMetadata(data);
            } catch (error) {
                console.error('Failed to fetch cluster metadata:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchMetadata();
    }, [activeCluster]); // Re-run when activeCluster changes

    if (!activeCluster) {
        return (
            <Box sx={{ p: 4, textAlign: 'center' }}>
                <Typography variant="h5" color="text.secondary">
                    No Cluster Connected
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
                    Please connect to a cluster in the Clusters tab to view metrics.
                </Typography>
            </Box>
        );
    }

    if (loading) {
        return <LinearProgress />; // Or a skeleton
    }

    if (!metadata) return null;

    // ... render existing dashboard ...


    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
                <CircularProgress />
            </Box>
        );
    }

    if (!metadata) return null;

    const formatUptime = (seconds: number): string => {
        const days = Math.floor(seconds / 86400);
        return `${days} days`;
    };

    const getHealthColor = (state: string) => {
        switch (state) {
            case 'Healthy': return '#10B981';
            case 'Degraded': return '#F59E0B';
            case 'Critical': return '#EF4444';
            default: return '#6B7280';
        }
    };

    const healthPercentage = metadata.cluster_state === 'Healthy' ? 100 :
        metadata.cluster_state === 'Degraded' ? 75 : 45;

    // Custom tooltip for better theme support
    const CustomTooltip = ({ active, payload, label }: any) => {
        if (active && payload && payload.length) {
            return (
                <Box sx={{
                    bgcolor: 'background.paper',
                    p: 1.5,
                    borderRadius: 1,
                    border: '1px solid',
                    borderColor: 'divider',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
                }}>
                    <Typography variant="caption" sx={{ fontSize: '0.7rem', fontWeight: 700, color: 'text.primary', display: 'block', mb: 0.5 }}>
                        {label}
                    </Typography>
                    {payload.map((entry: any, index: number) => (
                        <Typography key={index} variant="caption" sx={{ fontSize: '0.7rem', color: entry.color, display: 'block' }}>
                            {entry.name}: {entry.value}
                        </Typography>
                    ))}
                </Box>
            );
        }
        return null;
    };

    return (
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', p: 2, gap: 2 }}>
            {/* Hero Section - Split Cards */}
            <Grid container spacing={2} sx={{ flex: '0 0 auto' }}>
                {/* Health Status Card */}
                <Grid size={{ xs: 12, md: 3 }}>
                    <Card sx={{
                        height: '100%',
                        bgcolor: alpha(getHealthColor(metadata.cluster_state), 0.04), // Flat subtle background
                        border: '1px solid',
                        borderColor: alpha(getHealthColor(metadata.cluster_state), 0.2),
                        position: 'relative',
                        overflow: 'hidden',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        <CardContent sx={{ p: 1.5, width: '100%', '&:last-child': { pb: 1.5 } }}>
                            <Box sx={{ textAlign: 'center' }}>
                                <Box sx={{ position: 'relative', display: 'inline-block' }}>
                                    <CircularProgress
                                        variant="determinate"
                                        value={100}
                                        size={75}
                                        thickness={4}
                                        sx={{ color: alpha(getHealthColor(metadata.cluster_state), 0.15) }}
                                    />
                                    <CircularProgress
                                        variant="determinate"
                                        value={healthPercentage}
                                        size={75}
                                        thickness={4}
                                        sx={{
                                            color: getHealthColor(metadata.cluster_state),
                                            position: 'absolute',
                                            left: 0,
                                            strokeLinecap: 'round'
                                        }}
                                    />
                                    <Box sx={{
                                        position: 'absolute',
                                        top: '50%',
                                        left: '50%',
                                        transform: 'translate(-50%, -50%)',
                                        textAlign: 'center',
                                        width: '100%'
                                    }}>
                                        <Typography variant="h6" sx={{ fontWeight: 800, color: getHealthColor(metadata.cluster_state), lineHeight: 1 }}>
                                            {healthPercentage.toFixed(0)}%
                                        </Typography>
                                        <Typography sx={{
                                            fontSize: '0.5rem',
                                            fontWeight: 900,
                                            color: getHealthColor(metadata.cluster_state),
                                            textTransform: 'uppercase',
                                            lineHeight: 1.2,
                                            mt: 0.2,
                                            letterSpacing: '0.05em'
                                        }}>
                                            {metadata.cluster_state}
                                        </Typography>
                                    </Box>
                                </Box>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Consolidated Quick Stats Card */}
                <Grid size={{ xs: 12, md: 9 }}>
                    <Card sx={{ height: '100%', display: 'flex', alignItems: 'center' }}>
                        <CardContent sx={{ p: 0, width: '100%', '&:last-child': { pb: 0 } }}>
                            <Stack
                                direction="row"
                                divider={<Divider orientation="vertical" flexItem sx={{ my: 1.5, opacity: 0.5 }} />}
                                spacing={0}
                                sx={{ width: '100%', height: '100%' }}
                            >
                                {[
                                    { label: 'Topics', value: metadata.topic_count, status: 'active' },
                                    { label: 'Partitions', value: metadata.partition_count.toLocaleString(), status: 'healthy' },
                                    { label: 'Consumer Groups', value: metadata.consumer_group_count, status: 'active' },
                                    { label: 'Offline', value: metadata.offline_partitions, alert: metadata.offline_partitions > 0 },
                                    { label: 'Under-Replicated', value: metadata.under_replicated_partitions, alert: metadata.under_replicated_partitions > 20 }
                                ].map((stat, index) => (
                                    <Box key={index} sx={{
                                        flex: 1,
                                        p: 2,
                                        transition: 'all 0.2s',
                                        bgcolor: stat.alert ? alpha('#EF4444', 0.04) : 'transparent',
                                        '&:hover': {
                                            bgcolor: stat.alert ? alpha('#EF4444', 0.08) : (theme) => alpha(theme.palette.action.hover, 0.04)
                                        }
                                    }}>
                                        <Typography variant="caption" sx={{
                                            fontSize: '0.65rem',
                                            fontWeight: 700,
                                            textTransform: 'uppercase',
                                            color: 'text.secondary',
                                            letterSpacing: 0.5,
                                            display: 'block'
                                        }}>
                                            {stat.label}
                                        </Typography>
                                        <Typography variant="h5" sx={{
                                            fontWeight: 800,
                                            mt: 0.5,
                                            color: stat.alert ? '#EF4444' : 'text.primary',
                                            lineHeight: 1.1
                                        }}>
                                            {stat.value}
                                        </Typography>
                                        {stat.status && (
                                            <Typography variant="caption" sx={{ fontSize: '0.6rem', color: '#10B981', fontWeight: 600 }}>
                                                {stat.status}
                                            </Typography>
                                        )}
                                    </Box>
                                ))}
                            </Stack>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {/* Real-Time Metrics Chart */}
            <Card sx={{ flex: 1.5, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
                <CardContent sx={{ p: 2, flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 1, color: 'text.primary', whiteSpace: 'nowrap' }}>
                            <Box sx={{ width: 3, height: 16, bgcolor: '#F59E0B', borderRadius: 1 }} />
                            Live Metrics
                        </Typography>

                        {metricsData.length > 0 && (
                            <Stack direction="row" spacing={3} alignItems="center" sx={{ mx: 2, flex: 1, justifyContent: 'center' }}>
                                <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
                                    <Typography variant="caption" sx={{ fontWeight: 700, color: '#3B82F6', textTransform: 'uppercase', fontSize: '0.65rem' }}>Throughput</Typography>
                                    <Typography variant="body2" sx={{ fontWeight: 800, color: 'text.primary' }}>{metricsData[metricsData.length - 1].throughput.toLocaleString()}</Typography>
                                    <Typography variant="caption" sx={{ fontSize: '0.6rem', color: 'text.secondary' }}>msg/s</Typography>
                                </Box>
                                <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
                                    <Typography variant="caption" sx={{ fontWeight: 700, color: '#10B981', textTransform: 'uppercase', fontSize: '0.65rem' }}>Latency</Typography>
                                    <Typography variant="body2" sx={{ fontWeight: 800, color: 'text.primary' }}>{metricsData[metricsData.length - 1].latency}</Typography>
                                    <Typography variant="caption" sx={{ fontSize: '0.6rem', color: 'text.secondary' }}>ms</Typography>
                                </Box>
                                <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
                                    <Typography variant="caption" sx={{ fontWeight: 700, color: '#EF4444', textTransform: 'uppercase', fontSize: '0.65rem' }}>Errors</Typography>
                                    <Typography variant="body2" sx={{ fontWeight: 800, color: 'text.primary' }}>{metricsData[metricsData.length - 1].errors}</Typography>
                                </Box>
                            </Stack>
                        )}

                        <Box sx={{ display: 'flex', gap: 2, flexShrink: 0 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#3B82F6' }} />
                                <Typography variant="caption" sx={{ fontSize: '0.65rem', fontWeight: 600 }}>Tput</Typography>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#10B981' }} />
                                <Typography variant="caption" sx={{ fontSize: '0.65rem', fontWeight: 600 }}>Lat</Typography>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#EF4444' }} />
                                <Typography variant="caption" sx={{ fontSize: '0.65rem', fontWeight: 600 }}>Err</Typography>
                            </Box>
                        </Box>
                    </Box>

                    <Box sx={{ flex: 1, minHeight: 0, width: '100%' }}>
                        {metricsData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={metricsData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke={alpha('#000', 0.05)} vertical={false} />
                                    <XAxis
                                        dataKey="time"
                                        tick={{ fontSize: 10, fill: 'currentColor', fontWeight: 600 }}
                                        stroke="transparent"
                                        style={{ color: 'text.secondary', opacity: 0.8 }}
                                        minTickGap={30}
                                        interval={5} // This helps but let's be more specific if data is available
                                    />
                                    <YAxis
                                        yAxisId="left"
                                        tick={{ fontSize: 10, fill: 'currentColor' }}
                                        stroke="currentColor"
                                        style={{ color: 'text.primary' }}
                                    />
                                    <YAxis
                                        yAxisId="right"
                                        orientation="right"
                                        tick={{ fontSize: 10, fill: 'currentColor' }}
                                        stroke="currentColor"
                                        style={{ color: 'text.primary' }}
                                    />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Line
                                        yAxisId="left"
                                        type="monotone"
                                        dataKey="throughput"
                                        stroke="#3B82F6"
                                        strokeWidth={2}
                                        dot={false}
                                        animationDuration={300}
                                    />
                                    <Line
                                        yAxisId="right"
                                        type="monotone"
                                        dataKey="latency"
                                        stroke="#10B981"
                                        strokeWidth={2}
                                        dot={false}
                                        animationDuration={300}
                                    />
                                    <Line
                                        yAxisId="right"
                                        type="monotone"
                                        dataKey="errors"
                                        stroke="#EF4444"
                                        strokeWidth={2}
                                        dot={false}
                                        animationDuration={300}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        ) : (
                            <Box sx={{
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                height: '100%',
                                color: 'text.primary',
                                fontSize: '0.875rem',
                                fontWeight: 600
                            }}>
                                Initializing data stream...
                            </Box>
                        )}
                    </Box>

                </CardContent>
            </Card>

            {/* Metrics Grid */}
            <Box sx={{ flex: 1, minHeight: 0 }}>
                <Grid container spacing={2} sx={{ height: '100%' }}>
                    {/* Cluster Info Card */}
                    <Grid size={{ xs: 12, lg: 4 }} sx={{ height: '100%' }}>
                        <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                            <CardContent sx={{ p: 2, flex: 1, display: 'flex', flexDirection: 'column' }}>
                                <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Box sx={{ width: 3, height: 16, bgcolor: '#6366F1', borderRadius: 1 }} />
                                    Cluster Information
                                </Typography>
                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, flex: 1, justifyContent: 'center' }}>
                                    {[
                                        { label: 'Cluster ID', value: metadata.cluster_id },
                                        { label: 'Kafka Version', value: metadata.kafka_version },
                                        { label: 'Mode', value: metadata.mode },
                                        { label: 'Controller', value: metadata.controller_id !== null ? `Broker ${metadata.controller_id}` : 'N/A' },
                                        { label: 'Uptime', value: formatUptime(metadata.uptime_seconds) },
                                        { label: 'Message Format', value: metadata.message_format_version }
                                    ].map((item, idx) => (
                                        <Box key={idx} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <Typography variant="body2" sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>
                                                {item.label}
                                            </Typography>
                                            <Typography variant="body2" sx={{ fontWeight: 700, fontSize: '0.8rem', fontFamily: 'monospace' }}>
                                                {item.value}
                                            </Typography>
                                        </Box>
                                    ))}
                                </Box>
                            </CardContent>
                        </Card>
                    </Grid>

                    {/* Health Trend Card */}
                    <Grid size={{ xs: 12, lg: 4 }} sx={{ height: '100%' }}>
                        <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                            <CardContent sx={{ p: 2, flex: 1, display: 'flex', flexDirection: 'column' }}>
                                <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Box sx={{ width: 3, height: 16, bgcolor: '#10B981', borderRadius: 1 }} />
                                    Performance Metrics
                                </Typography>

                                <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                                    <Box sx={{ mb: 2 }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                            <Typography variant="caption" sx={{ fontSize: '0.7rem', color: 'text.secondary' }}>
                                                Throughput Trend
                                            </Typography>
                                            <Chip
                                                icon={trendPercent >= 0 ? <TrendingUp sx={{ fontSize: 12 }} /> : <TrendingDown sx={{ fontSize: 12 }} />}
                                                label={`${trendPercent >= 0 ? '+' : ''}${trendPercent.toFixed(1)}%`}
                                                size="small"
                                                sx={{
                                                    height: 18,
                                                    fontSize: '0.65rem',
                                                    fontWeight: 700,
                                                    bgcolor: trendPercent >= 0 ? alpha('#10B981', 0.1) : alpha('#EF4444', 0.1),
                                                    color: trendPercent >= 0 ? '#10B981' : '#EF4444',
                                                    '& .MuiChip-icon': { color: trendPercent >= 0 ? '#10B981' : '#EF4444' }
                                                }}
                                            />
                                        </Box>
                                        <Box sx={{ height: 60, width: '100%' }}>
                                            <ResponsiveContainer width="100%" height="100%">
                                                <AreaChart data={trendData}>
                                                    <defs>
                                                        <linearGradient id="healthGradient" x1="0" y1="0" x2="0" y2="1">
                                                            <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                                                            <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                                                        </linearGradient>
                                                    </defs>
                                                    <Area
                                                        type="monotone"
                                                        dataKey="value"
                                                        stroke="#10B981"
                                                        strokeWidth={2}
                                                        fill="url(#healthGradient)"
                                                        isAnimationActive={false}
                                                    />
                                                </AreaChart>
                                            </ResponsiveContainer>
                                        </Box>
                                    </Box>

                                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                                        {[
                                            { label: 'ISR Shrink Events', value: metadata.isr_shrink_events, trend: 'down' },
                                            { label: 'ISR Expand Events', value: metadata.isr_expand_events, trend: 'up' },
                                            { label: 'Controller Changes', value: metadata.active_controller_changes, trend: 'stable' }
                                        ].map((item, idx) => (
                                            <Box key={idx} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <Typography variant="body2" sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
                                                    {item.label}
                                                </Typography>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                    <Typography variant="body2" sx={{ fontWeight: 700, fontSize: '0.8rem' }}>
                                                        {item.value}
                                                    </Typography>
                                                    {item.trend === 'down' && <TrendingDown sx={{ fontSize: 14, color: '#10B981' }} />}
                                                </Box>
                                            </Box>
                                        ))}
                                    </Box>
                                </Box>
                            </CardContent>
                        </Card>
                    </Grid>

                    {/* Configuration Card */}
                    <Grid size={{ xs: 12, lg: 4 }} sx={{ height: '100%' }}>
                        <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                            <CardContent sx={{ p: 2, flex: 1, display: 'flex', flexDirection: 'column' }}>
                                <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Box sx={{ width: 3, height: 16, bgcolor: '#8B5CF6', borderRadius: 1 }} />
                                    Configuration
                                </Typography>
                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, flex: 1, justifyContent: 'center' }}>
                                    <Box>
                                        <Typography variant="caption" sx={{ fontSize: '0.7rem', color: 'text.secondary', display: 'block', mb: 0.5 }}>
                                            Replication Factor
                                        </Typography>
                                        <Typography variant="h6" sx={{ fontWeight: 800 }}>
                                            {metadata.default_replication_factor}
                                        </Typography>
                                    </Box>

                                    <Box>
                                        <Typography variant="caption" sx={{ fontSize: '0.7rem', color: 'text.secondary', display: 'block', mb: 0.5 }}>
                                            Log Retention
                                        </Typography>
                                        <Typography variant="h6" sx={{ fontWeight: 800 }}>
                                            {(metadata.log_retention_hours / 24).toFixed(0)} days
                                        </Typography>
                                        <LinearProgress
                                            variant="determinate"
                                            value={(metadata.log_retention_hours / 168) * 100}
                                            sx={{
                                                height: 4,
                                                borderRadius: 2,
                                                mt: 0.5,
                                                bgcolor: alpha('#8B5CF6', 0.1),
                                                '& .MuiLinearProgress-bar': {
                                                    borderRadius: 2,
                                                    bgcolor: '#8B5CF6'
                                                }
                                            }}
                                        />
                                    </Box>

                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pt: 1 }}>
                                        <Typography variant="body2" sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
                                            Auto Topic Creation
                                        </Typography>
                                        <Chip
                                            label={metadata.auto_topic_creation_enabled ? 'ON' : 'OFF'}
                                            size="small"
                                            sx={{
                                                height: 20,
                                                fontSize: '0.65rem',
                                                fontWeight: 700,
                                                bgcolor: metadata.auto_topic_creation_enabled ? alpha('#10B981', 0.15) : alpha('#6B7280', 0.15),
                                                color: metadata.auto_topic_creation_enabled ? '#10B981' : '#6B7280'
                                            }}
                                        />
                                    </Box>

                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <Typography variant="body2" sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
                                            Unclean Leader Election
                                        </Typography>
                                        <Chip
                                            label={metadata.unclean_leader_election_enabled ? 'ON' : 'OFF'}
                                            size="small"
                                            sx={{
                                                height: 20,
                                                fontSize: '0.65rem',
                                                fontWeight: 700,
                                                bgcolor: metadata.unclean_leader_election_enabled ? alpha('#F59E0B', 0.15) : alpha('#10B981', 0.15),
                                                color: metadata.unclean_leader_election_enabled ? '#F59E0B' : '#10B981'
                                            }}
                                        />
                                    </Box>
                                </Box>
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
            </Box>
        </Box>
    );
};

export default ClusterMetrics;
