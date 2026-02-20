import React from 'react';
import { Box, Typography, Chip, Button, IconButton, useTheme, alpha } from '@mui/material';
import { RefreshRounded as RefreshIcon, CloudQueueRounded as CloudIcon } from '@mui/icons-material';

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
    const theme = useTheme();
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
                            ? alpha(theme.palette.success.main, 0.1)
                            : alpha(theme.palette.primary.main, 0.08),
                        borderColor: 'transparent',
                        color: isActive ? theme.palette.success.light : 'text.secondary',
                        border: isActive ? `1px solid ${alpha(theme.palette.success.main, 0.2)}` : `1px solid ${alpha(theme.palette.primary.main, 0.12)}`,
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
                        bgcolor: isActive ? theme.palette.success.light : theme.palette.primary.light,
                        '&:hover': {
                            bgcolor: isActive ? theme.palette.success.main : theme.palette.primary.main,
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
