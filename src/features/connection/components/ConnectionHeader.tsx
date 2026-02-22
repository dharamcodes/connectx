import React from 'react';
import { Stack, Box, Typography, IconButton, CircularProgress, alpha, useTheme } from '@mui/material';
import { RefreshRounded as RefreshIcon } from '@mui/icons-material';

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
        <Box sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            p: 3,
            borderRadius: 3,
            bgcolor: alpha(theme.palette.background.paper, 0.4),
            border: '1px solid',
            borderColor: alpha(theme.palette.divider, 0.05),
            backdropFilter: 'blur(10px)'
        }}>
            <Stack direction="row" alignItems="center" spacing={3}>
                <Box>
                    <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
                        <Typography variant="h4" sx={{ fontWeight: 900, letterSpacing: '-0.04em', lineHeight: 1 }}>
                            {clusterName}
                        </Typography>
                        <Box sx={{
                            px: 1.25, py: 0.25, borderRadius: 1,
                            bgcolor: alpha(theme.palette.primary.main, 0.1),
                            border: '1px solid',
                            borderColor: alpha(theme.palette.primary.main, 0.2)
                        }}>
                            <Typography variant="caption" sx={{ fontWeight: 900, color: 'primary.main', textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.65rem' }}>
                                {environment}
                            </Typography>
                        </Box>
                    </Stack>
                    <Stack direction="row" spacing={1.5} divider={<Box sx={{ width: 4, height: 4, borderRadius: '50%', bgcolor: 'text.disabled', alignSelf: 'center' }} />}>
                        <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ letterSpacing: '0.02em' }}>
                            {protocol} Protocol
                        </Typography>
                        <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ letterSpacing: '0.02em', opacity: 0.8 }}>
                            {bootstrap.split(',')[0]}
                        </Typography>
                    </Stack>
                </Box>
            </Stack>

            <IconButton
                onClick={onRefresh}
                disabled={loading}
                sx={{
                    border: '1px solid',
                    borderColor: alpha(theme.palette.divider, 0.1),
                    borderRadius: 2,
                    width: 44,
                    height: 44,
                    bgcolor: alpha(theme.palette.background.paper, 0.5),
                    transition: 'all 0.2s',
                    '&:hover': {
                        borderColor: 'primary.main',
                        bgcolor: alpha(theme.palette.primary.main, 0.04),
                        transform: 'rotate(180deg)'
                    }
                }}
            >
                {loading ? <CircularProgress size={18} /> : <RefreshIcon sx={{ fontSize: 20 }} />}
            </IconButton>
        </Box>
    );
};
