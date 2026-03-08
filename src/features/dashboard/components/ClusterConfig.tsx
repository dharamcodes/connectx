import React from 'react';
import { Card, CardContent, Typography, Box, Chip, alpha, useTheme, Stack, Divider } from '@mui/material';
import {
    TimerRounded as RetentionIcon,
    LayersRounded as ReplicationIcon,
    AutoAwesomeRounded as AutoTopicIcon,
    SecurityRounded as SecurityIcon
} from '@mui/icons-material';

interface ClusterConfigProps {
    replicationFactor: number;
    retentionHours: number;
    autoTopicCreation: boolean;
    uncleanLeaderElection: boolean;
}

export const ClusterConfig: React.FC<ClusterConfigProps> = ({
    replicationFactor = 1, retentionHours = 168, autoTopicCreation = false, uncleanLeaderElection = false
}) => {
    const theme = useTheme();
    const retentionDays = (retentionHours / 24).toFixed(0);

    const configItems = [
        {
            label: 'REPLICATION',
            value: replicationFactor,
            icon: <ReplicationIcon sx={{ fontSize: 18 }} />,
            color: theme.palette.primary.main,
            sub: 'FACTOR'
        },
        {
            label: 'RETENTION',
            value: `${retentionDays} days`,
            icon: <RetentionIcon sx={{ fontSize: 18 }} />,
            color: theme.palette.info.main,
            sub: 'WINDOW'
        }
    ];

    return (
        <Card sx={{
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            position: 'relative',
            overflow: 'hidden',
            '&::before': {
                content: '""',
                position: 'absolute',
                top: 0,
                right: 0,
                width: 100,
                height: 100,
                background: `radial-gradient(circle at top right, ${alpha(theme.palette.info.main, 0.08)}, transparent 70%)`,
                pointerEvents: 'none'
            }
        }}>
            <CardContent sx={{ p: { xs: 2.5, md: 3 }, flex: 1, display: 'flex', flexDirection: 'column' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                    <Typography variant="subtitle2" sx={{
                        fontWeight: 900,
                        color: theme.palette.text.primary,
                        textTransform: 'uppercase',
                        letterSpacing: '0.1em',
                        fontSize: '0.75rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1
                    }}>
                        <Box sx={{ width: 4, height: 16, bgcolor: theme.palette.info.main, borderRadius: 1 }} />
                        GLOBAL CONFIGURATION
                    </Typography>
                </Box>

                <Stack spacing={2.5} sx={{ flex: 1 }}>
                    <Box sx={{ display: 'flex', gap: 2 }}>
                        {configItems.map((item, idx) => (
                            <Box key={idx} sx={{
                                flex: 1,
                                p: 2,
                                borderRadius: 3,
                                bgcolor: alpha(item.color, 0.04),
                                border: '1px solid',
                                borderColor: alpha(item.color, 0.1)
                            }}>
                                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                                    <Box sx={{ color: item.color, display: 'flex' }}>{item.icon}</Box>
                                    <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.6rem' }}>
                                        {item.label}
                                    </Typography>
                                </Stack>
                                <Typography variant="h5" sx={{ fontWeight: 900, color: 'text.primary', display: 'flex', alignItems: 'baseline', gap: 0.5 }}>
                                    {item.value}
                                    <Typography variant="caption" sx={{ fontSize: '0.65rem', fontWeight: 700, opacity: 0.5, textTransform: 'uppercase' }}>
                                        {item.sub}
                                    </Typography>
                                </Typography>
                            </Box>
                        ))}
                    </Box>

                    <Divider sx={{ opacity: 0.05 }} />

                    <Stack spacing={1.5}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Stack direction="row" spacing={1} alignItems="center">
                                <AutoTopicIcon sx={{ fontSize: 16, color: autoTopicCreation ? 'success.main' : 'text.disabled' }} />
                                <Typography variant="body2" sx={{ fontSize: '0.7rem', color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase' }}>AUTO CREATION</Typography>
                            </Stack>
                            <Chip
                                label={autoTopicCreation ? 'ENABLED' : 'DISABLED'}
                                size="small"
                                sx={{
                                    height: 20, fontSize: '0.6rem', fontWeight: 900, textTransform: 'uppercase',
                                    bgcolor: autoTopicCreation ? alpha(theme.palette.success.main, 0.1) : alpha(theme.palette.divider, 0.1),
                                    color: autoTopicCreation ? 'success.main' : 'text.secondary',
                                    borderRadius: 1.5
                                }}
                            />
                        </Box>

                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Stack direction="row" spacing={1} alignItems="center">
                                <SecurityIcon sx={{ fontSize: 16, color: uncleanLeaderElection ? 'warning.main' : 'success.main' }} />
                                <Typography variant="body2" sx={{ fontSize: '0.7rem', color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase' }}>UNCLEAN ELECTION</Typography>
                            </Stack>
                            <Chip
                                label={uncleanLeaderElection ? 'ALLOWED' : 'PROHIBITED'}
                                size="small"
                                sx={{
                                    height: 20, fontSize: '0.6rem', fontWeight: 900, textTransform: 'uppercase',
                                    bgcolor: uncleanLeaderElection ? alpha(theme.palette.warning.main, 0.1) : alpha(theme.palette.success.main, 0.1),
                                    color: uncleanLeaderElection ? 'warning.main' : 'success.main',
                                    borderRadius: 1.5
                                }}
                            />
                        </Box>
                    </Stack>
                </Stack>
            </CardContent>
        </Card>
    );
};

