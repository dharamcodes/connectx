import React from 'react';
import { Card, CardContent, Box, Typography, alpha, useTheme } from '@mui/material';

interface QuickStat {
    label: string;
    value: React.ReactNode;
    color: string;
    alert?: boolean;
}

interface QuickStatsProps {
    stats: QuickStat[];
}

export const QuickStats: React.FC<QuickStatsProps> = ({ stats }) => {
    const theme = useTheme();
    return (
        <Card sx={{ height: '100%', display: 'flex', alignItems: 'center' }}>
            <CardContent sx={{ p: 0, width: '100%', '&:last-child': { pb: 0 } }}>
                <Box sx={{
                    display: 'flex',
                    width: '100%',
                    height: '100%',
                    flexDirection: { xs: 'column', sm: 'row' }
                }}>
                    {stats.map((stat, index) => (
                        <Box key={index} sx={{
                            flex: 1, p: 1,
                            transition: 'all 0.2s',
                            bgcolor: stat.alert ? alpha(theme.palette.error.main, 0.04) : 'transparent',
                            '&:hover': {
                                bgcolor: stat.alert ? alpha(theme.palette.error.main, 0.08) : alpha(theme.palette.primary.main, 0.03)
                            },
                            textAlign: 'center',
                            borderRight: { sm: index < stats.length - 1 ? '1px solid' : 'none' },
                            borderColor: 'divider',
                            borderBottom: { xs: index < stats.length - 1 ? '1px solid' : 'none', sm: 'none' },
                        }}>
                            <Typography variant="caption" sx={{
                                fontSize: '0.55rem', fontWeight: 700, textTransform: 'uppercase',
                                color: stat.color, letterSpacing: 0.5, display: 'block'
                            }}>
                                {stat.label}
                            </Typography>
                            <Typography variant="h5" sx={{
                                fontWeight: 800, mt: 0.25,
                                color: stat.alert ? theme.palette.error.main : 'text.primary',
                                lineHeight: 1.1,
                                fontVariantNumeric: 'tabular-nums',
                                minWidth: 60
                            }}>
                                {stat.value}
                            </Typography>
                        </Box>
                    ))}
                </Box>
            </CardContent>
        </Card>
    );
};
