import React from 'react';
import { Box, Card, Typography } from '@mui/material';
import { StorageRounded as ClusterIcon } from '@mui/icons-material';

export const NoConnectionCard: React.FC = () => {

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
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                mb: 3
            }}>
                <Box sx={{
                    width: 72, height: 72, borderRadius: 4,
                    bgcolor: 'background.paper',
                    border: '1px solid', borderColor: 'divider',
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
