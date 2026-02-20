import React from 'react';
import { Grid, Box, Stack, Typography, alpha, useTheme } from '@mui/material';
import { TopicRounded as TopicIcon, AssessmentRounded as SummaryIcon, BarChartRounded as MetricsIcon, SecurityRounded as SecurityIcon } from '@mui/icons-material';
import { ClusterMetadata } from '../types';

interface StatCardsGridProps {
    metadata: ClusterMetadata | null;
    loading: boolean;
}

export const StatCardsGrid: React.FC<StatCardsGridProps> = ({ metadata, loading }) => {
    const theme = useTheme();
    const stats = [
        {
            label: 'Topics',
            value: loading ? '…' : (metadata?.topic_count ?? '—'),
            icon: <TopicIcon sx={{ fontSize: 16 }} />,
            color: theme.palette.primary.light,
        },
        {
            label: 'Health',
            value: loading ? '…' : (metadata?.cluster_state ?? '—'),
            icon: <SummaryIcon sx={{ fontSize: 16 }} />,
            color: metadata?.cluster_state === 'Healthy' ? theme.palette.success.main : theme.palette.warning.main,
        },
        {
            label: 'Brokers',
            value: loading ? '…' : (metadata?.broker_count ?? '—'),
            icon: <MetricsIcon sx={{ fontSize: 16 }} />,
            color: theme.palette.warning.main,
        },
        {
            label: 'Partitions',
            value: loading ? '…' : (metadata?.partition_count ?? '—'),
            icon: <SecurityIcon sx={{ fontSize: 16 }} />,
            color: theme.palette.info.main,
        },
    ];

    return (
        <Grid container spacing={{ xs: 1, sm: 1.5 }}>
            {stats.map((card, idx) => (
                <Grid size={{ xs: 6, sm: 3 }} key={idx}>
                    <Box sx={{
                        p: { xs: 1, sm: 1.5 },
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
    );
};
