import React from 'react';
import { Grid, Box, Stack, Typography, alpha, useTheme } from '@mui/material';
import {
    TopicRounded as TopicIcon,
    AssessmentRounded as SummaryIcon,
    GroupRounded as GroupRoundedIcon,
    SecurityRounded as SecurityIcon,
    DnsRounded as BrokerIcon,
    SendRounded as ProducerIcon
} from '@mui/icons-material';
import { ClusterMetadata } from '../types';

interface StatCardsGridProps {
    metadata: ClusterMetadata | null;
    loading: boolean;
}

export const StatCardsGrid: React.FC<StatCardsGridProps> = ({ metadata, loading }) => {
    const theme = useTheme();

    const stats = [
        {
            label: 'Brokers',
            value: loading ? '…' : (metadata?.broker_count ?? '—'),
            icon: <BrokerIcon sx={{ fontSize: 16 }} />,
            color: theme.palette.secondary.main,
        },
        {
            label: 'Topics',
            value: loading ? '…' : (metadata?.topic_count ?? '—'),
            icon: <TopicIcon sx={{ fontSize: 16 }} />,
            color: theme.palette.primary.main,
        },
        {
            label: 'Producers',
            value: loading ? '…' : (metadata?.producer_count ?? '—'),
            icon: <ProducerIcon sx={{ fontSize: 16 }} />,
            color: theme.palette.error.main,
        },
        {
            label: 'Consumer Groups',
            value: loading ? '…' : (metadata?.consumer_group_count ?? '—'),
            icon: <GroupRoundedIcon sx={{ fontSize: 16 }} />,
            color: theme.palette.warning.main,
        },
        {
            label: 'Partitions',
            value: loading ? '…' : (metadata?.partition_count ?? '—'),
            icon: <SecurityIcon sx={{ fontSize: 16 }} />,
            color: theme.palette.info.main,
        },
        {
            label: 'Health',
            value: loading ? '…' : (metadata?.cluster_state ?? '—'),
            icon: <SummaryIcon sx={{ fontSize: 16 }} />,
            color: metadata?.cluster_state === 'Healthy' ? theme.palette.success.main : theme.palette.warning.main,
        },
    ];

    return (
        <Grid container spacing={2}>
            {stats.map((card, idx) => (
                <Grid size={{ xs: 12, sm: 4, md: 2 }} key={idx}>
                    <Box sx={{
                        p: 2,
                        borderRadius: 3.5,
                        border: '1px solid',
                        borderColor: 'divider',
                        borderLeft: `3px solid ${card.color}`,
                        bgcolor: alpha(card.color, 0.02),
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                        '&:hover': {
                            transform: 'translateY(-2px)',
                            boxShadow: `0 8px 24px -10px ${alpha(card.color, 0.4)}`,
                            bgcolor: alpha(card.color, 0.04),
                            borderColor: alpha(card.color, 0.2)
                        }
                    }}>
                        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                            <Box sx={{ color: card.color, display: 'flex' }}>{card.icon}</Box>
                            <Typography variant="caption" color="text.secondary" fontWeight={800} sx={{ textTransform: 'uppercase', letterSpacing: '0.08em', fontSize: '0.6rem' }}>
                                {card.label}
                            </Typography>
                        </Stack>
                        <Typography variant="h5" sx={{
                            color: card.color,
                            fontWeight: 900,
                            lineHeight: 1,
                            mt: 0.5,
                            fontSize: '1.25rem',
                            fontVariantNumeric: 'tabular-nums'
                        }}>
                            {card.value}
                        </Typography>
                    </Box>
                </Grid>
            ))}
        </Grid>
    );
};
