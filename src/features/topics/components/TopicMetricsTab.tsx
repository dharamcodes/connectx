import React from 'react';
import { Typography, Grid, Card, Stack, Box, Divider, LinearProgress, alpha } from '@mui/material';
import { Topic } from '../types';

interface TopicMetricsTabProps {
    topic: Topic;
}

export const TopicMetricsTab: React.FC<TopicMetricsTabProps> = ({ topic }) => {
    return (
        <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 6 }}>
                <Card variant="outlined" sx={{ p: 3, textAlign: 'center', bgcolor: (theme) => alpha(theme.palette.info.main, 0.05) }}>
                    <Typography variant="overline" color="info.main" fontWeight={700}>Messages Throughput</Typography>
                    <Stack direction="row" spacing={4} justifyContent="center" sx={{ mt: 2 }}>
                        <Box>
                            <Typography variant="h4" fontWeight={800}>{topic.messages_in_sec}</Typography>
                            <Typography variant="caption" color="text.secondary">In / sec</Typography>
                        </Box>
                        <Divider orientation="vertical" flexItem />
                        <Box>
                            <Typography variant="h4" fontWeight={800}>{topic.messages_out_sec}</Typography>
                            <Typography variant="caption" color="text.secondary">Out / sec</Typography>
                        </Box>
                    </Stack>
                </Card>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
                <Card variant="outlined" sx={{ p: 3, textAlign: 'center', bgcolor: (theme) => alpha(theme.palette.success.main, 0.05) }}>
                    <Typography variant="overline" color="success.main" fontWeight={700}>Bytes Throughput</Typography>
                    <Stack direction="row" spacing={4} justifyContent="center" sx={{ mt: 2 }}>
                        <Box>
                            <Typography variant="h4" fontWeight={800}>{(topic.bytes_in_sec / 1024).toFixed(1)}</Typography>
                            <Typography variant="caption" color="text.secondary">KB In / sec</Typography>
                        </Box>
                        <Divider orientation="vertical" flexItem />
                        <Box>
                            <Typography variant="h4" fontWeight={800}>{(topic.bytes_out_sec / 1024).toFixed(1)}</Typography>
                            <Typography variant="caption" color="text.secondary">KB Out / sec</Typography>
                        </Box>
                    </Stack>
                </Card>
            </Grid>
            <Grid size={{ xs: 12 }}>
                <Card variant="outlined" sx={{ p: 3 }}>
                    <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 2 }}>Storage Distribution</Typography>
                    <Stack spacing={2}>
                        <Box>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                                <Typography variant="body2">Total Disk Space</Typography>
                                <Typography variant="body2" fontWeight={700}>{(topic.size_bytes / (1024 * 1024)).toFixed(1)} MB</Typography>
                            </Box>
                            <LinearProgress variant="determinate" value={70} sx={{ height: 8, borderRadius: 4 }} />
                        </Box>
                    </Stack>
                </Card>
            </Grid>
        </Grid>
    );
};
