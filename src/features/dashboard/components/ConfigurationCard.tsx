import React from 'react';
import { Card, CardContent, Typography, Box, Chip, LinearProgress, alpha } from '@mui/material';

interface ConfigurationCardProps {
    replicationFactor: number;
    retentionHours: number;
    autoTopicCreation: boolean;
    uncleanLeaderElection: boolean;
}

export const ConfigurationCard: React.FC<ConfigurationCardProps> = ({
    replicationFactor, retentionHours, autoTopicCreation, uncleanLeaderElection
}) => {
    return (
        <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ p: { xs: 1.5, md: 2 }, flex: 1, display: 'flex', flexDirection: 'column' }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5, color: '#38BDF8' }}>
                    Configuration
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, flex: 1, justifyContent: 'center' }}>
                    <Box>
                        <Typography variant="caption" sx={{ fontSize: '0.7rem', color: 'text.secondary', display: 'block', mb: 0.5 }}>
                            Replication Factor
                        </Typography>
                        <Typography variant="h6" sx={{ fontWeight: 800 }}>
                            {replicationFactor}
                        </Typography>
                    </Box>

                    <Box>
                        <Typography variant="caption" sx={{ fontSize: '0.7rem', color: 'text.secondary', display: 'block', mb: 0.5 }}>
                            Log Retention
                        </Typography>
                        <Typography variant="h6" sx={{ fontWeight: 800 }}>
                            {(retentionHours / 24).toFixed(0)} days
                        </Typography>
                        <LinearProgress
                            variant="determinate"
                            value={(retentionHours / 168) * 100}
                            sx={{
                                height: 4, borderRadius: 2, mt: 0.5,
                                bgcolor: alpha('#8B5CF6', 0.1),
                                '& .MuiLinearProgress-bar': { borderRadius: 2, bgcolor: '#8B5CF6' }
                            }}
                        />
                    </Box>

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pt: 1 }}>
                        <Typography variant="body2" sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>Auto Topic Creation</Typography>
                        <Chip
                            label={autoTopicCreation ? 'ON' : 'OFF'}
                            size="small"
                            sx={{
                                height: 20, fontSize: '0.65rem', fontWeight: 700,
                                bgcolor: autoTopicCreation ? alpha('#10B981', 0.15) : alpha('#6B7280', 0.15),
                                color: autoTopicCreation ? '#10B981' : '#6B7280'
                            }}
                        />
                    </Box>

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="body2" sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>Unclean Leader Election</Typography>
                        <Chip
                            label={uncleanLeaderElection ? 'ON' : 'OFF'}
                            size="small"
                            sx={{
                                height: 20, fontSize: '0.65rem', fontWeight: 700,
                                bgcolor: uncleanLeaderElection ? alpha('#F59E0B', 0.15) : alpha('#10B981', 0.15),
                                color: uncleanLeaderElection ? '#F59E0B' : '#10B981'
                            }}
                        />
                    </Box>
                </Box>
            </CardContent>
        </Card>
    );
};
