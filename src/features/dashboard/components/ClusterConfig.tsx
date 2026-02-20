import React from 'react';
import { Card, CardContent, Typography, Box, Chip, LinearProgress, alpha, useTheme } from '@mui/material';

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
    return (
        <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ p: { xs: 1.5, md: 2 }, flex: 1, display: 'flex', flexDirection: 'column' }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5, color: theme.palette.info.main, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Configuration
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, flex: 1, justifyContent: 'center' }}>
                    <Box>
                        <Typography variant="caption" sx={{ fontSize: '0.7rem', color: 'text.secondary', display: 'block', mb: 0.5, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>
                            Replication Factor
                        </Typography>
                        <Typography variant="h6" sx={{ fontWeight: 800 }}>
                            {replicationFactor}
                        </Typography>
                    </Box>

                    <Box>
                        <Typography variant="caption" sx={{ fontSize: '0.7rem', color: 'text.secondary', display: 'block', mb: 0.5, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>
                            Log Retention
                        </Typography>
                        <Typography variant="h6" sx={{ fontWeight: 800 }}>
                            {retentionDays} days
                        </Typography>
                        <LinearProgress
                            variant="determinate"
                            value={Math.min(((retentionHours / 168) * 100), 100)}
                            sx={{
                                height: 4, borderRadius: 2, mt: 0.5,
                                bgcolor: alpha(theme.palette.primary.main, 0.1),
                                '& .MuiLinearProgress-bar': { borderRadius: 2, bgcolor: theme.palette.primary.main }
                            }}
                        />
                    </Box>

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pt: 1 }}>
                        <Typography variant="body2" sx={{ fontSize: '0.7rem', color: 'text.secondary', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Auto Topic Creation</Typography>
                        <Chip
                            label={autoTopicCreation ? 'ON' : 'OFF'}
                            size="small"
                            sx={{
                                height: 20, fontSize: '0.65rem', fontWeight: 700,
                                bgcolor: autoTopicCreation ? alpha(theme.palette.success.main, 0.15) : alpha(theme.palette.text.secondary, 0.15),
                                color: autoTopicCreation ? theme.palette.success.main : theme.palette.text.secondary
                            }}
                        />
                    </Box>

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="body2" sx={{ fontSize: '0.7rem', color: 'text.secondary', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Unclean Leader Election</Typography>
                        <Chip
                            label={uncleanLeaderElection ? 'ON' : 'OFF'}
                            size="small"
                            sx={{
                                height: 20, fontSize: '0.65rem', fontWeight: 700,
                                bgcolor: uncleanLeaderElection ? alpha(theme.palette.warning.main, 0.15) : alpha(theme.palette.success.main, 0.15),
                                color: uncleanLeaderElection ? theme.palette.warning.main : theme.palette.success.main
                            }}
                        />
                    </Box>
                </Box>
            </CardContent>
        </Card>
    );
};
