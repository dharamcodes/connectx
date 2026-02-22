import React from 'react';
import { Box, Grid, CircularProgress } from '@mui/material';
import { useKafka } from '../../../store/KafkaContext';
import { useClusterMetrics } from '../hooks/useClusterMetrics';
import { HealthStatus } from './HealthStatus';
import { QuickStats } from './QuickStats';
import { MetricsChart } from './MetricsChart';
import { ClusterDetails } from './ClusterDetails';
import { PerformanceStats } from './PerformanceStats';
import { ClusterConfig } from './ClusterConfig';

interface ClusterMetricsProps {
    timeRange?: string;
}

const ClusterMetrics: React.FC<ClusterMetricsProps> = ({ timeRange = '1h' }) => {
    const { activeCluster } = useKafka();
    // useClusterMetrics handles the 5s refresh loop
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
        return days === 0 ? '< 1 day' : `${days} days`;
    };

    const quickStats = [
        { label: 'Topics', value: metadata.topic_count, color: 'primary.main' },
        { label: 'Partitions', value: metadata.partition_count.toLocaleString(), color: 'info.main' },
        { label: 'Consumer Groups', value: metadata.consumer_group_count, color: 'success.main' },
        { label: 'Producers', value: metadata.producer_count, color: 'warning.main' },
        { label: 'Offline', value: metadata.offline_partitions, alert: metadata.offline_partitions > 0, color: metadata.offline_partitions > 0 ? 'error.main' : 'text.secondary' },
        { label: 'Under-Rep.', value: metadata.under_replicated_partitions, alert: metadata.under_replicated_partitions > 20, color: metadata.under_replicated_partitions > 20 ? 'warning.main' : 'text.secondary' }
    ];

    return (
        <Box sx={{
            display: 'flex',
            flexDirection: 'column',
            p: 0,
            gap: 3,
            height: '100%',
            overflow: 'hidden'
        }}>
            <Grid container spacing={3} sx={{ flex: '0 0 auto' }}>
                <Grid size={{ xs: 12, sm: 12, md: 3 }}>
                    <HealthStatus
                        status={metadata.cluster_state}
                        offlinePartitions={metadata.offline_partitions}
                        totalPartitions={metadata.partition_count}
                    />
                </Grid>
                <Grid size={{ xs: 12, sm: 12, md: 9 }}>
                    <QuickStats stats={quickStats} />
                </Grid>
            </Grid>

            <Box sx={{ flex: '1 1 auto', minHeight: { xs: 180, sm: 200, md: 220 }, overflow: 'hidden' }}>
                <MetricsChart data={metricsData} />
            </Box>

            <Box sx={{ flex: '0 0 auto', overflow: 'auto' }}>
                <Grid container spacing={3} alignItems="stretch">
                    <Grid size={{ xs: 12, md: 4 }}>
                        <ClusterDetails
                            clusterId={metadata.cluster_id}
                            version={metadata.kafka_version}
                            mode={metadata.mode}
                            controller={metadata.controller_id !== null ? `Broker ${metadata.controller_id}` : 'N/A'}
                            uptime={formatUptime(metadata.uptime_seconds)}
                            format={metadata.message_format_version}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, md: 4 }}>
                        <PerformanceStats
                            trendPercent={trendPercent}
                            trendData={trendData}
                            shrinkEvents={metadata.isr_shrink_events}
                            expandEvents={metadata.isr_expand_events}
                            controllerChanges={metadata.active_controller_changes}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, md: 4 }}>
                        <ClusterConfig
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
