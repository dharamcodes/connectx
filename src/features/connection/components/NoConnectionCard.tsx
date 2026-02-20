import React from 'react';
import { Box, Card, Typography, alpha, useTheme } from '@mui/material';
import { Storage as ClusterIcon } from '@mui/icons-material';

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
            border: '1px dashed',
            borderColor: 'divider',
            bgcolor: alpha(theme.palette.primary.main, 0.02)
        }}>
            <Box sx={{
                p: 3,
                borderRadius: '50%',
                bgcolor: (theme) => alpha(theme.palette.primary.main, 0.05),
                mb: 2,
                border: '1px dashed',
                borderColor: (theme) => alpha(theme.palette.primary.main, 0.3)
            }}>
                <ClusterIcon sx={{ fontSize: 48, color: 'primary.main', opacity: 0.7 }} />
            </Box>
            <Typography variant="h6" fontWeight={700} sx={{
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: theme.palette.primary.main,
            }} gutterBottom>No Active Connection</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 360 }}>
                Select a cluster from the sidebar to view detailed metadata and topic management.
            </Typography>
        </Card>
    );
};
