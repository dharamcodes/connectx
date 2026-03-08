import React from 'react';
import { Typography, Grid, Card, Box, Chip, Divider } from '@mui/material';
import { Topic } from '../types';

interface TopicOverviewTabProps {
    topic: Topic;
}

const InfoRow: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 0.75 }}>
        <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            {label}
        </Typography>
        <Box>{value}</Box>
    </Box>
);

const formatBytes = (bytes: number) => {
    if (bytes <= 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
};

const formatMs = (ms: number) => {
    if (ms < 0) return 'Unlimited';
    if (ms === 0) return '0 ms';
    const days = ms / (1000 * 60 * 60 * 24);
    if (days >= 1) return `${days.toFixed(1)}d`;
    const hours = ms / (1000 * 60 * 60);
    return `${hours.toFixed(1)}h`;
};

export const TopicOverviewTab: React.FC<TopicOverviewTabProps> = ({ topic }) => {
    return (
        <Grid container spacing={2}>
            {/* Partition & Replication */}
            <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="caption" sx={{ fontWeight: 800, textTransform: 'uppercase', color: 'primary.main', letterSpacing: '0.06em' }}>
                    PARTITION & REPLICATION
                </Typography>
                <Card variant="outlined" sx={{ mt: 1, p: 1.5 }}>
                    <InfoRow label="Partitions" value={
                        <Chip label={topic.partitions} size="small" color="primary" sx={{ height: 20, fontWeight: 800, fontSize: '11px' }} />
                    } />
                    <Divider sx={{ opacity: 0.4 }} />
                    <InfoRow label="Replication Factor" value={
                        <Typography variant="body2" fontWeight={700}>{topic.replication_factor ?? 1}</Typography>
                    } />
                    <Divider sx={{ opacity: 0.4 }} />
                    <InfoRow label="Min In-Sync Replicas" value={
                        <Typography variant="body2" fontWeight={700}>{topic.min_isr ?? 1}</Typography>
                    } />
                    <Divider sx={{ opacity: 0.4 }} />
                    <InfoRow label="Status" value={
                        <Chip
                            label={topic.status}
                            size="small"
                            sx={{
                                height: 20, fontWeight: 800, fontSize: '11px',
                                bgcolor: topic.status === 'Healthy' ? 'success.main' : 'warning.main',
                                color: '#fff'
                            }}
                        />
                    } />
                </Card>
            </Grid>

            {/* Storage & Retention */}
            <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="caption" sx={{ fontWeight: 800, textTransform: 'uppercase', color: 'secondary.main', letterSpacing: '0.06em' }}>
                    STORAGE & RETENTION
                </Typography>
                <Card variant="outlined" sx={{ mt: 1, p: 1.5 }}>
                    <InfoRow label="Retention Time" value={
                        <Typography variant="body2" fontWeight={700} sx={{ fontFamily: 'monospace' }}>{formatMs(topic.retention_ms)}</Typography>
                    } />
                    <Divider sx={{ opacity: 0.4 }} />
                    <InfoRow label="Cleanup Policy" value={
                        <Chip label={topic.cleanup_policy} size="small" sx={{ height: 20, textTransform: 'uppercase', fontWeight: 800, fontSize: '10px' }} />
                    } />
                    <Divider sx={{ opacity: 0.4 }} />
                    <InfoRow label="Segment Size" value={
                        <Typography variant="body2" fontWeight={700} sx={{ fontFamily: 'monospace' }}>{formatBytes(topic.segment_size)}</Typography>
                    } />
                    <Divider sx={{ opacity: 0.4 }} />
                    <InfoRow label="Total Data (Est.)" value={
                        <Typography variant="body2" fontWeight={700} sx={{ fontFamily: 'monospace' }}>{formatBytes(topic.size_bytes)}</Typography>
                    } />
                </Card>
            </Grid>

            {/* Encoding & Config */}
            <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="caption" sx={{ fontWeight: 800, textTransform: 'uppercase', color: 'info.main', letterSpacing: '0.06em' }}>
                    ENCODING & COMPRESSION
                </Typography>
                <Card variant="outlined" sx={{ mt: 1, p: 1.5 }}>
                    <InfoRow label="Compression Type" value={
                        <Chip label={topic.compression_type} size="small" variant="outlined" sx={{ height: 20, fontWeight: 800, fontSize: '10px', textTransform: 'uppercase' }} />
                    } />
                    <Divider sx={{ opacity: 0.4 }} />
                    <InfoRow label="Timestamp Type" value={
                        <Typography variant="body2" fontWeight={600}>{topic.message_timestamp_type}</Typography>
                    } />
                    <Divider sx={{ opacity: 0.4 }} />
                    <InfoRow label="Internal Topic" value={
                        <Chip label={topic.is_internal ? 'YES' : 'NO'} size="small"
                            color={topic.is_internal ? 'warning' : 'default'}
                            sx={{ height: 20, fontWeight: 800, fontSize: '10px' }} />
                    } />
                </Card>
            </Grid>

            {/* Identity */}
            <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="caption" sx={{ fontWeight: 800, textTransform: 'uppercase', color: 'text.secondary', letterSpacing: '0.06em' }}>
                    METADATA
                </Typography>
                <Card variant="outlined" sx={{ mt: 1, p: 1.5 }}>
                    <InfoRow label="Topic Name" value={
                        <Typography variant="body2" fontWeight={700} sx={{ fontFamily: 'monospace', color: 'primary.main', maxWidth: 200, wordBreak: 'break-all' }}>{topic.name}</Typography>
                    } />
                    <Divider sx={{ opacity: 0.4 }} />
                    <InfoRow label="Created By" value={
                        <Typography variant="body2" fontWeight={600} color="text.secondary">{topic.created_by || 'N/A'}</Typography>
                    } />
                    <Divider sx={{ opacity: 0.4 }} />
                    <InfoRow label="Last Updated" value={
                        <Typography variant="body2" fontWeight={600} color="text.secondary">
                            {topic.updated_at ? new Date(topic.updated_at * 1000).toLocaleString() : 'N/A'}
                        </Typography>
                    } />
                </Card>
            </Grid>
        </Grid>
    );
};
