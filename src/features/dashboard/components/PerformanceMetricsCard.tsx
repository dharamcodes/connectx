import React from 'react';
import { Card, CardContent, Typography, Box, Chip, alpha, Stack, ResponsiveContainer } from '@mui/material';
import { TrendingUp, TrendingDown } from '@mui/icons-material';
import { AreaChart, Area, ResponsiveContainer as RechartsResponsiveContainer } from 'recharts';

interface PerformanceMetricsCardProps {
    trendPercent: number;
    trendData: any[];
    shrinkEvents: number;
    expandEvents: number;
    controllerChanges: number;
}

export const PerformanceMetricsCard: React.FC<PerformanceMetricsCardProps> = ({
    trendPercent, trendData, shrinkEvents, expandEvents, controllerChanges
}) => {
    return (
        <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ p: { xs: 1.5, md: 2 }, flex: 1, display: 'flex', flexDirection: 'column' }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5, color: '#34D399' }}>
                    Performance Metrics
                </Typography>

                <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                    <Box sx={{ mb: 2 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                            <Typography variant="caption" sx={{ fontSize: '0.7rem', color: 'text.secondary' }}>Throughput Trend</Typography>
                            <Chip
                                icon={trendPercent >= 0 ? <TrendingUp sx={{ fontSize: 12 }} /> : <TrendingDown sx={{ fontSize: 12 }} />}
                                label={`${trendPercent >= 0 ? '+' : ''}${trendPercent.toFixed(1)}%`}
                                size="small"
                                sx={{
                                    height: 18, fontSize: '0.65rem', fontWeight: 700,
                                    bgcolor: trendPercent >= 0 ? alpha('#10B981', 0.1) : alpha('#EF4444', 0.1),
                                    color: trendPercent >= 0 ? '#10B981' : '#EF4444'
                                }}
                            />
                        </Box>
                        <Box sx={{ height: 60, width: '100%' }}>
                            <RechartsResponsiveContainer width="100%" height="100%">
                                <AreaChart data={trendData}>
                                    <defs>
                                        <linearGradient id="healthGradient" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <Area type="monotone" dataKey="value" stroke="#10B981" strokeWidth={2} fill="url(#healthGradient)" isAnimationActive={false} />
                                </AreaChart>
                            </RechartsResponsiveContainer>
                        </Box>
                    </Box>

                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                        {[
                            { label: 'ISR Shrink Events', value: shrinkEvents, isDown: true },
                            { label: 'ISR Expand Events', value: expandEvents, isUp: true },
                            { label: 'Controller Changes', value: controllerChanges }
                        ].map((item, idx) => (
                            <Box key={idx} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Typography variant="body2" sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>{item.label}</Typography>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                    <Typography variant="body2" sx={{ fontWeight: 700, fontSize: '0.8rem' }}>{item.value}</Typography>
                                    {item.isDown && <TrendingDown sx={{ fontSize: 14, color: '#10B981' }} />}
                                    {item.isUp && <TrendingUp sx={{ fontSize: 14, color: '#10B981' }} />}
                                </Box>
                            </Box>
                        ))}
                    </Box>
                </Box>
            </CardContent>
        </Card>
    );
};
