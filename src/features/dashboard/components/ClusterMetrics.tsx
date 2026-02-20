import React from 'react';
import { Box, Grid, CircularProgress } from '@mui/material';
import { useKafka } from '../../../store/KafkaContext';
import { useClusterMetrics } from '../hooks/useClusterMetrics';
import { HealthStatusCard } from './HealthStatusCard';
import { QuickStatsGrid } from './QuickStatsGrid';
import { LiveMetricsChart } from './LiveMetricsChart';
import { ClusterInfoCard } from './ClusterInfoCard';
import { PerformanceMetricsCard } from './PerformanceMetricsCard';
import { ConfigurationCard } from './ConfigurationCard';

interface ClusterMetricsProps {
    timeRange?: string;
}

const ClusterMetrics: React.FC<ClusterMetricsProps> = ({ timeRange = '1h' }) => {
    const { activeCluster } = useKafka();
    const { metadata, loading, metricsData, trendData, trendPercent } = useClusterMetrics(timeRange);

    if (!activeCluster) return null;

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

    const quickStats = [
        { label: 'Topics', value: metadata.topic_count, color: 'primary.main' },
        { label: 'Partitions', value: metadata.partition_count.toLocaleString(), color: '#38BDF8' },
        { label: 'Consumers', value: metadata.consumer_group_count, color: '#34D399' },
        { label: 'Offline', value: metadata.offline_partitions, alert: metadata.offline_partitions > 0, color: metadata.offline_partitions > 0 ? '#F87171' : '#64748B' },
        { label: 'Under-Rep.', value: metadata.under_replicated_partitions, alert: metadata.under_replicated_partitions > 20, color: metadata.under_replicated_partitions > 20 ? '#FBBF24' : '#64748B' }
    ];

    return (
        <Box sx={{ 
            display: 'flex', 
            flexDirection: 'column', 
            p: { xs: 1, sm: 1.5 }, 
            gap: { xs: 1, sm: 1.5 }, 
            height: '100%', 
            overflow: 'hidden'
        }}>
            <Grid container spacing={1} sx={{ flex: '0 0 auto' }}>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <HealthStatusCard status={metadata.cluster_state} />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 9 }}>
                    <QuickStatsGrid stats={quickStats} />
                </Grid>
            </Grid>

            <Box sx={{ flex: '1 1 auto', minHeight: { xs: 180, sm: 200, md: 220 }, overflow: 'hidden' }}>
                <LiveMetricsChart data={metricsData} />
            </Box>

            <Box sx={{ flex: '0 0 auto', overflow: 'auto' }}>
                <Grid container spacing={1} alignItems="stretch">
                    <Grid size={{ xs: 12, md: 4 }}>
                        <ClusterInfoCard
                            clusterId={metadata.cluster_id}
                            version={metadata.kafka_version}
                            mode={metadata.mode}
                            controller={metadata.controller_id !== null ? `Broker ${metadata.controller_id}` : 'N/A'}
                            uptime={formatUptime(metadata.uptime_seconds)}
                            format={metadata.message_format_version}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, md: 4 }}>
                        <PerformanceMetricsCard
                            trendPercent={trendPercent}
                            trendData={trendData}
                            shrinkEvents={metadata.isr_shrink_events}
                            expandEvents={metadata.isr_expand_events}
                            controllerChanges={metadata.active_controller_changes}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, md: 4 }}>
                        <ConfigurationCard
                            replicationFactor={metadata.default_replication_factor}
                            retentionHours={metadata.log_retention_hours}
                            autoTopicCreation={metadata.auto_topic_creation_enabled}
                            uncleanLeaderElection={metadata.unclean_leader_election_enabled}
                        />
                    </Grid>
                </Grid>
            </Box>
        </Box>
    );
};

export default ClusterMetrics;
