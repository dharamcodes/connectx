import React from 'react';
import { Box, Typography, Button } from '@mui/material';
import { Storage as ClusterIcon, CloudQueue as CloudIcon } from '@mui/icons-material';

interface NoClusterConnectedProps {
    onConnect: () => void;
}

export const NoClusterConnected: React.FC<NoClusterConnectedProps> = ({ onConnect }) => {
    return (
        <Box sx={{
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 2,
            px: 2,
        }}>
            <Box sx={{
                width: 72, height: 72, borderRadius: 3,
                bgcolor: 'rgba(129,140,248,0.07)',
                border: '1.5px solid rgba(129,140,248,0.2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
                <ClusterIcon sx={{ fontSize: 36, color: 'primary.main', opacity: 0.7 }} />
            </Box>
            <Typography variant="h6" sx={{
                fontWeight: 800,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: 'primary.main',
            }}>
                No Cluster Connected
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', maxWidth: 320 }}>
                Connect to a Kafka cluster to view real-time metrics and cluster health.
            </Typography>
            <Button
                variant="contained"
                startIcon={<CloudIcon />}
                onClick={onConnect}
                size="small"
                sx={{
                    mt: 1, height: 34, px: 2,
                    bgcolor: '#6366F1',
                    '&:hover': { bgcolor: '#4F46E5' },
                }}
            >
                Connect Cluster
            </Button>
        </Box>
    );
};
