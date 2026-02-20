import React from 'react';
import { Typography, Grid, Card, Stack, Box, Chip } from '@mui/material';
import { Topic } from '../types';

interface TopicOverviewTabProps {
    topic: Topic;
}

export const TopicOverviewTab: React.FC<TopicOverviewTabProps> = ({ topic }) => {
    return (
        <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 700 }}>Cluster Details</Typography>
                <Card variant="outlined" sx={{ p: 2 }}>
                    <Stack spacing={2}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Typography variant="caption" color="text.secondary">Replication Factor</Typography>
                            <Typography variant="body2" fontWeight={700}>{topic.replication_factor ?? 1}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Typography variant="caption" color="text.secondary">Cleanup Policy</Typography>
                            <Chip label={topic.cleanup_policy} size="small" sx={{ height: 20, textTransform: 'uppercase', fontWeight: 700, fontSize: '10px' }} />
                        </Box>
                        <Box>
                            <Typography variant="caption" color="text.secondary">Created Date</Typography>
                            <Typography variant="body2">{topic.created_at ? new Date(topic.created_at * 1000).toLocaleString() : 'N/A'}</Typography>
                        </Box>
                    </Stack>
                </Card>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 700 }}>Advanced Settings</Typography>
                <Card variant="outlined" sx={{ p: 2 }}>
                    <Stack spacing={2}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Typography variant="caption" color="text.secondary">Min ISR</Typography>
                            <Typography variant="body2" fontWeight={600}>{topic.min_isr ?? 2}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Typography variant="caption" color="text.secondary">Compression</Typography>
                            <Typography variant="body2" fontWeight={600} sx={{ textTransform: 'capitalize' }}>{topic.compression_type}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Typography variant="caption" color="text.secondary">Timestamp Type</Typography>
                            <Typography variant="body2" fontWeight={600}>{topic.message_timestamp_type}</Typography>
                        </Box>
                    </Stack>
                </Card>
            </Grid>
        </Grid>
    );
};
