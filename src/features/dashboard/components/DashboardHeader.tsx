import React from 'react';
import { Box, Typography, Chip, Button, IconButton } from '@mui/material';
import { Refresh as RefreshIcon, CloudQueue as CloudIcon } from '@mui/icons-material';

interface DashboardHeaderProps {
    clusterName: string;
    isActive: boolean;
    lastRefresh: Date;
    onRefresh: () => void;
    onConnect: () => void;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
    clusterName,
    isActive,
    lastRefresh,
    onRefresh,
    onConnect
}) => {
    return (
        <Box sx={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            flexShrink: 0,
            flexWrap: 'wrap',
            gap: 1,
            mb: 1
        }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                <Chip
                    label={clusterName}
                    size="small"
                    sx={{
                        fontWeight: 700, height: 22, fontSize: '0.7rem',
                        background: isActive
                            ? 'rgba(52,211,153,0.1)'
                            : 'rgba(129,140,248,0.08)',
                        borderColor: 'transparent',
                        color: isActive ? '#34D399' : 'text.secondary',
                        border: isActive ? '1px solid rgba(52,211,153,0.2)' : '1px solid rgba(129,140,248,0.12)',
                    }}
                />
                <Typography variant="caption" color="text.secondary" sx={{ display: { xs: 'none', sm: 'block' } }}>
                    Updated: {lastRefresh.toLocaleTimeString()}
                </Typography>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Button
                    variant="contained"
                    startIcon={<CloudIcon />}
                    onClick={onConnect}
                    size="small"
                    sx={{
                        height: 28, px: 1.5, fontWeight: 700,
                        letterSpacing: '0.05em', fontSize: '0.65rem',
                        bgcolor: isActive ? '#34D399' : '#818CF8',
                        '&:hover': {
                            bgcolor: isActive ? '#10B981' : '#6366F1',
                        }
                    }}
                >
                    {isActive ? 'Connected' : 'Connect'}
                </Button>

                <IconButton
                    size="small"
                    onClick={onRefresh}
                    sx={{
                        border: 1,
                        borderColor: 'divider',
                        width: 28,
                        height: 28,
                        borderRadius: 1
                    }}
                >
                    <RefreshIcon sx={{ fontSize: 14 }} />
                </IconButton>
            </Box>
        </Box>
    );
};
