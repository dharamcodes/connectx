import React from 'react';
import { Box, Typography, Button, useTheme, alpha } from '@mui/material';
import { StorageRounded as ClusterIcon, CloudQueueRounded as CloudIcon } from '@mui/icons-material';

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
            px: 2,
            bgcolor: 'transparent',
        }}>
            <Box sx={{
                position: 'relative',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                mb: 3,
                animation: 'float 6s ease-in-out infinite',
                '@keyframes float': {
                    '0%, 100%': { transform: 'translateY(0)' },
                    '50%': { transform: 'translateY(-10px)' },
                }
            }}>
                <Box sx={{
                    position: 'absolute',
                    width: 100, height: 100, borderRadius: '50%',
                    background: `radial-gradient(circle, ${alpha(theme.palette.primary.main, 0.4)} 0%, transparent 70%)`,
                    filter: 'blur(15px)',
                    zIndex: 0,
                }} />
                <Box sx={{
                    width: 72, height: 72, borderRadius: 4,
                    bgcolor: alpha(theme.palette.background.paper, 0.8),
                    backdropFilter: 'blur(10px)',
                    border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
                    boxShadow: `0 8px 32px ${alpha(theme.palette.primary.main, 0.15)}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    zIndex: 1,
                }}>
                    <ClusterIcon sx={{ fontSize: 36, color: 'primary.main' }} />
                </Box>
            </Box>
            <Typography variant="h5" sx={{
                fontWeight: 800,
                letterSpacing: '-0.02em',
                color: 'text.primary',
            }}>
                No Connection
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', maxWidth: 320, lineHeight: 1.6, mb: 1 }}>
                Please select or connect to a Kafka cluster from the Clusters terminal to begin monitoring.
            </Typography>
            <Button
                variant="contained"
                startIcon={<CloudIcon />}
                onClick={onConnect}
                size="large"
                sx={{ px: 4, borderRadius: 2 }}
            >
                Connect Cluster
            </Button>
        </Box>
    );
};
