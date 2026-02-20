import React from 'react';
import { Card, CardContent, Typography, Box, Chip, alpha, useTheme } from '@mui/material';
import { TrendingUpRounded as TrendingUp, TrendingDownRounded as TrendingDown } from '@mui/icons-material';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';

interface PerformanceStatsProps {
    trendPercent: number;
    trendData: any[];
    shrinkEvents: number;
    expandEvents: number;
    controllerChanges: number;
}

export const PerformanceStats: React.FC<PerformanceStatsProps> = ({
    trendPercent = 0, trendData = [], shrinkEvents = 0, expandEvents = 0, controllerChanges = 0
}) => {
    const theme = useTheme();
    return (
        <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ p: { xs: 1.5, md: 2 }, flex: 1, display: 'flex', flexDirection: 'column' }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5, color: theme.palette.success.light, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Performance Metrics
                </Typography>

                <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                    <Box sx={{ mb: 2 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                            <Typography variant="caption" sx={{ fontSize: '0.7rem', color: 'text.secondary', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Throughput Trend</Typography>
                            <Chip
                                icon={trendPercent >= 0 ? <TrendingUp sx={{ fontSize: 12 }} /> : <TrendingDown sx={{ fontSize: 12 }} />}
                                label={`${trendPercent >= 0 ? '+' : ''}${trendPercent.toFixed(1)}%`}
                                size="small"
                                sx={{
                                    height: 18, fontSize: '0.65rem', fontWeight: 700,
                                    bgcolor: trendPercent >= 0 ? alpha(theme.palette.success.main, 0.1) : alpha(theme.palette.error.main, 0.1),
                                    color: trendPercent >= 0 ? theme.palette.success.main : theme.palette.error.main
                                }}
                            />
                        </Box>
                        <Box sx={{ height: 60, width: '100%' }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={trendData}>
                                    <defs>
                                        <linearGradient id="perfGradient" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor={theme.palette.success.main} stopOpacity={0.3} />
                                            <stop offset="95%" stopColor={theme.palette.success.main} stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <Area type="monotone" dataKey="value" stroke={theme.palette.success.main} strokeWidth={2} fill="url(#perfGradient)" isAnimationActive={false} />
                                </AreaChart>
                            </ResponsiveContainer>
                        </Box>
                    </Box>

                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                        {[
                            { label: 'ISR SHRINK EVENTS', value: shrinkEvents, isDown: true },
                            { label: 'ISR EXPAND EVENTS', value: expandEvents, isUp: true },
                            { label: 'CONTROLLER CHANGES', value: controllerChanges }
                        ].map((item, idx) => (
                            <Box key={idx} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Typography variant="body2" sx={{ fontSize: '0.7rem', color: 'text.secondary', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>{item.label}</Typography>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                    <Typography variant="body2" sx={{ fontWeight: 700, fontSize: '0.8rem' }}>{item.value}</Typography>
                                    {item.isDown && <TrendingDown sx={{ fontSize: 14, color: theme.palette.success.main }} />}
                                    {item.isUp && <TrendingUp sx={{ fontSize: 14, color: theme.palette.success.main }} />}
                                </Box>
                            </Box>
                        ))}
                    </Box>
                </Box>
            </CardContent>
        </Card>
    );
};
