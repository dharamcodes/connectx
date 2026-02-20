import React from 'react';
import { Card, CardContent, Box, Typography, CircularProgress, alpha } from '@mui/material';

interface HealthStatusCardProps {
    status: string;
}

export const HealthStatusCard: React.FC<HealthStatusCardProps> = ({ status }) => {
    const getHealthColor = (state: string) => {
        switch (state) {
            case 'Healthy': return '#10B981';
            case 'Degraded': return '#F59E0B';
            case 'Critical': return '#EF4444';
            default: return '#6B7280';
        }
    };

    const healthPercentage = status === 'Healthy' ? 100 : status === 'Degraded' ? 75 : 45;
    const color = getHealthColor(status);

    return (
        <Card sx={{
            height: '100%',
            minHeight: { xs: 80, sm: '100%' },
            bgcolor: alpha(color, 0.04),
            border: '1px solid',
            borderColor: alpha(color, 0.2),
            position: 'relative',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
        }}>
            <CardContent sx={{ p: { xs: 1, sm: 1.5 }, width: '100%', '&:last-child': { pb: { xs: 1, sm: 1.5 } } }}>
                <Box sx={{ textAlign: 'center' }}>
                    <Box sx={{ position: 'relative', display: 'inline-block', width: { xs: 50, sm: 70 }, height: { xs: 50, sm: 70 } }}>
                        <CircularProgress
                            variant="determinate"
                            value={100}
                            size={70}
                            thickness={4}
                            sx={{ color: alpha(color, 0.15) }}
                        />
                        <CircularProgress
                            variant="determinate"
                            value={healthPercentage}
                            size={70}
                            thickness={4}
                            sx={{
                                color: color,
                                position: 'absolute',
                                left: 0,
                                top: 0,
                                strokeLinecap: 'round'
                            }}
                        />
                        <Box sx={{
                            position: 'absolute',
                            top: '50%',
                            left: '50%',
                            transform: 'translate(-50%, -50%)',
                            textAlign: 'center',
                            width: '100%'
                        }}>
                            <Typography variant="h6" sx={{ fontWeight: 800, color: color, lineHeight: 1, fontSize: { xs: '0.9rem', sm: '1.1rem' } }}>
                                {healthPercentage.toFixed(0)}%
                            </Typography>
                            <Typography sx={{
                                fontSize: { xs: '0.4rem', sm: '0.5rem' },
                                fontWeight: 900,
                                color: color,
                                textTransform: 'uppercase',
                                lineHeight: 1.2,
                                mt: 0.1,
                                letterSpacing: '0.05em'
                            }}>
                                {status}
                            </Typography>
                        </Box>
                    </Box>
                </Box>
            </CardContent>
        </Card>
    );
};
