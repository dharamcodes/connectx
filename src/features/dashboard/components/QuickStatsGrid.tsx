import React from 'react';
import { Card, CardContent, Box, Typography, alpha } from '@mui/material';

interface QuickStat {
    label: string;
    value: React.ReactNode;
    color: string;
    alert?: boolean;
}

interface QuickStatsGridProps {
    stats: QuickStat[];
}

export const QuickStatsGrid: React.FC<QuickStatsGridProps> = ({ stats }) => {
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
                            bgcolor: stat.alert ? alpha('#EF4444', 0.04) : 'transparent',
                            '&:hover': {
                                bgcolor: stat.alert ? alpha('#EF4444', 0.08) : 'rgba(99,102,241,0.03)'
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
                                color: stat.alert ? '#EF4444' : 'text.primary',
                                lineHeight: 1.1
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
