import React from 'react';
import { Card, CardContent, Box, Typography, alpha, useTheme } from '@mui/material';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { CHART_COLORS } from '../../../theme/theme';

interface MetricsChartProps {
    data: any[];
}

export const MetricsChart: React.FC<MetricsChartProps> = ({ data }) => {
    const theme = useTheme();
    const CustomTooltip = ({ active, payload, label }: any) => {
        if (active && payload && payload.length) {
            return (
                <Box sx={{
                    bgcolor: 'background.paper',
                    p: 1.5,
                    borderRadius: 1,
                    border: '1px solid',
                    borderColor: 'divider',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
                }}>
                    <Typography variant="caption" sx={{ fontSize: '0.7rem', fontWeight: 700, color: 'text.primary', display: 'block', mb: 0.5 }}>
                        {label}
                    </Typography>
                    {payload.map((entry: any, index: number) => (
                        <Typography key={index} variant="caption" sx={{ fontSize: '0.7rem', color: entry.color, display: 'block' }}>
                            {entry.name}: {entry.value}
                        </Typography>
                    ))}
                </Box>
            );
        }
        return null;
    };

    return (
        <Card sx={{ height: '100%', minHeight: { xs: 160, sm: 200, md: 220 }, display: 'flex', flexDirection: 'column', borderLeft: `3px solid ${theme.palette.warning.main}` }}>
            <CardContent sx={{ p: { xs: 1, sm: 1.5 }, flex: 1, display: 'flex', flexDirection: 'column', '&:last-child': { pb: { xs: 1, sm: 1.5 } } }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1, flexWrap: 'wrap', gap: 0.5 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800, color: theme.palette.warning.light, fontSize: { xs: '0.65rem', sm: '0.75rem' } }}>
                        Live Metrics
                    </Typography>

                    {data.length > 0 && (
                        <Box sx={{ display: 'flex', gap: { xs: 1, sm: 2 }, flexWrap: 'wrap' }}>
                            <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.25 }}>
                                <Typography variant="caption" sx={{ fontWeight: 700, color: CHART_COLORS.throughput, textTransform: 'uppercase', fontSize: '0.5rem' }}>Tput</Typography>
                                <Typography variant="body2" sx={{ fontWeight: 800, fontSize: '0.7rem' }}>{data[data.length - 1].throughput.toLocaleString()}</Typography>
                                <Typography variant="caption" sx={{ fontSize: '0.5rem' }}>msg/s</Typography>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.25 }}>
                                <Typography variant="caption" sx={{ fontWeight: 700, color: CHART_COLORS.latency, textTransform: 'uppercase', fontSize: '0.5rem' }}>Lat</Typography>
                                <Typography variant="body2" sx={{ fontWeight: 800, fontSize: '0.7rem' }}>{data[data.length - 1].latency}</Typography>
                                <Typography variant="caption" sx={{ fontSize: '0.5rem' }}>ms</Typography>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.25 }}>
                                <Typography variant="caption" sx={{ fontWeight: 700, color: CHART_COLORS.errors, textTransform: 'uppercase', fontSize: '0.5rem' }}>Err</Typography>
                                <Typography variant="body2" sx={{ fontWeight: 800, fontSize: '0.7rem' }}>{data[data.length - 1].errors}</Typography>
                            </Box>
                        </Box>
                    )}

                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                        {[CHART_COLORS.throughput, CHART_COLORS.latency, CHART_COLORS.errors].map((c, i) => (
                            <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 0.25 }}>
                                <Box sx={{ width: 5, height: 5, borderRadius: '50%', bgcolor: c }} />
                                <Typography variant="caption" sx={{ fontSize: '0.5rem', fontWeight: 600 }}>{['Tput', 'Lat', 'Err'][i]}</Typography>
                            </Box>
                        ))}
                    </Box>
                </Box>

                <Box sx={{ flex: 1, minHeight: { xs: 100, sm: 130 }, width: '100%' }}>
                    {data.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={data} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke={alpha('#000', 0.05)} vertical={false} />
                                <XAxis dataKey="time" tick={{ fontSize: 8 }} stroke="transparent" minTickGap={30} interval={5} />
                                <YAxis yAxisId="left" tick={{ fontSize: 8 }} />
                                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 8 }} />
                                <Tooltip content={<CustomTooltip />} />
                                <Line yAxisId="left" type="monotone" dataKey="throughput" stroke={CHART_COLORS.throughput} strokeWidth={2} dot={false} isAnimationActive={false} />
                                <Line yAxisId="right" type="monotone" dataKey="latency" stroke={CHART_COLORS.latency} strokeWidth={2} dot={false} isAnimationActive={false} />
                                <Line yAxisId="right" type="monotone" dataKey="errors" stroke={CHART_COLORS.errors} strokeWidth={2} dot={false} isAnimationActive={false} />
                            </LineChart>
                        </ResponsiveContainer>
                    ) : (
                        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                            <Typography variant="body2">Initializing stream...</Typography>
                        </Box>
                    )}
                </Box>
            </CardContent>
        </Card>
    );
};
