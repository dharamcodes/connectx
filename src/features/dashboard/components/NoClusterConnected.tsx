import React from 'react';
import { Box, Typography, Button } from '@mui/material';
import { StorageRounded as ClusterIcon, CloudQueueRounded as CloudIcon } from '@mui/icons-material';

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
            bgcolor: 'transparent',
        }}>
            <Box sx={{
                display: 'flex', alignItems: 'center', justifyItems: 'center',
                mb: 3
            }}>
                <Box sx={{
                    width: 72, height: 72, borderRadius: 4,
                    bgcolor: 'background.paper',
                    border: '1px solid', borderColor: 'divider',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    position: 'relative', zIndex: 1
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
