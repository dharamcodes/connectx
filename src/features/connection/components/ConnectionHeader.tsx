import React from 'react';
import { Stack, Box, Typography, IconButton, CircularProgress, alpha, useTheme } from '@mui/material';
import { RefreshRounded as RefreshIcon, StorageRounded as ClusterIcon } from '@mui/icons-material';

interface ConnectionHeaderProps {
    clusterName: string;
    environment: string;
    protocol: string;
    bootstrap: string;
    loading: boolean;
    onRefresh: () => void;
}

export const ConnectionHeader: React.FC<ConnectionHeaderProps> = ({
    clusterName,
    environment,
    protocol,
    bootstrap,
    loading,
    onRefresh
}) => {
    const theme = useTheme();

    return (
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Stack direction="row" alignItems="center" spacing={1.5}>
                <Box sx={{
                    p: 0.75, borderRadius: 1,
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                    color: 'primary.main', display: 'flex'
                }}>
                    <ClusterIcon sx={{ fontSize: 20 }} />
                </Box>
                <Box>
                    <Typography variant="h5" sx={{ color: 'primary.main', lineHeight: 1.2, mb: 0.25 }}>
                        {clusterName}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>
                        {environment} · {protocol} · {bootstrap.split(',')[0]}
                    </Typography>
                </Box>
            </Stack>
            <IconButton
                size="small"
                onClick={onRefresh}
                disabled={loading}
                sx={{ border: `1px solid`, borderColor: 'divider', borderRadius: 1, width: 32, height: 32 }}
            >
                {loading ? <CircularProgress size={14} /> : <RefreshIcon sx={{ fontSize: 16 }} />}
            </IconButton>
        </Box>
    );
};
