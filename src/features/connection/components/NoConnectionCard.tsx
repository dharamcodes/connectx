import React from 'react';
import { Box, Card, Typography, alpha, useTheme } from '@mui/material';
import { StorageRounded as ClusterIcon } from '@mui/icons-material';

export const NoConnectionCard: React.FC = () => {
    const theme = useTheme();

    return (
        <Card sx={{
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            textAlign: 'center',
            border: 'none',
            bgcolor: 'transparent',
            boxShadow: 'none',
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
                mb: 1
            }}>
                No Connection
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 360, lineHeight: 1.6 }}>
                Please select or connect to a Kafka cluster from the sidebar to view detailed metadata and topic management.
            </Typography>
        </Card>
    );
};
