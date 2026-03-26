import React from 'react';
import { Box, Typography, Button, alpha, useTheme } from '@mui/material';
import { HubRounded as HubIcon, PowerRounded as ConnectIcon } from '@mui/icons-material';

interface NoClusterConnectedProps {
    onConnect: () => void;
}

export const NoClusterConnected: React.FC<NoClusterConnectedProps> = ({ onConnect }) => {
    const theme = useTheme();
    return (
        <Box sx={{
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 2,
            px: 4,
            animation: 'fadeIn 0.4s ease both',
        }}>
            {/* Glow icon */}
            <Box sx={{ position: 'relative', mb: 1 }}>
                <Box sx={{
                    position: 'absolute', inset: -12, borderRadius: '50%',
                    background: `radial-gradient(ellipse at center, ${alpha(theme.palette.primary.main, 0.18)} 0%, transparent 70%)`,
                    animation: 'pulse 3s infinite ease-in-out',
                }} />
                <Box sx={{
                    width: 80, height: 80, borderRadius: '50%',
                    background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.15)}, ${alpha(theme.palette.secondary.main, 0.1)})`,
                    border: '1px solid',
                    borderColor: alpha(theme.palette.primary.main, 0.25),
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    position: 'relative', zIndex: 1,
                    boxShadow: `0 0 32px ${alpha(theme.palette.primary.main, 0.15)}`,
                }}>
                    <HubIcon sx={{ fontSize: 38, color: 'primary.light', opacity: 0.9 }} />
                </Box>
            </Box>

            <Box sx={{ textAlign: 'center', maxWidth: 340 }}>
                <Typography variant="h5" sx={{
                    fontWeight: 800, letterSpacing: '-0.02em',
                    color: 'text.primary', mb: 1,
                }}>
                    No cluster connected
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                    Select an active cluster from the sidebar or connect a new one to start monitoring, producing, and consuming messages.
                </Typography>
            </Box>

            <Button
                variant="contained"
                startIcon={<ConnectIcon />}
                onClick={onConnect}
                sx={{
                    mt: 1, px: 4, py: 1.1, borderRadius: 2, fontWeight: 700,
                    background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
                    boxShadow: `0 4px 20px ${alpha(theme.palette.primary.main, 0.4)}`,
                    '&:hover': {
                        boxShadow: `0 6px 28px ${alpha(theme.palette.primary.main, 0.55)}`,
                    }
                }}
            >
                Connect a Cluster
            </Button>
        </Box>
    );
};
