import React from 'react';
import {
    ListItemButton, ListItemIcon, ListItemText, Stack, Typography, Chip, IconButton, CircularProgress, alpha, useTheme
} from '@mui/material';
import { StorageRounded as ClusterIcon, EditRounded as EditIcon, DeleteRounded as DeleteIcon, LinkRounded as ConnectIcon, LinkOffRounded as DisconnectIcon } from '@mui/icons-material';
import { Cluster } from '../types';

interface ClusterSidebarItemProps {
    cluster: Cluster;
    isActive: boolean;
    isConnecting: boolean;
    onConnectToggle: (e: React.MouseEvent, cluster: Cluster) => void;
    onEdit: (e: React.MouseEvent, cluster: Cluster) => void;
    onDelete: (e: React.MouseEvent, cluster: Cluster) => void;
}

export const ClusterSidebarItem: React.FC<ClusterSidebarItemProps> = React.memo(({
    cluster, isActive, isConnecting, onConnectToggle, onEdit, onDelete
}) => {
    const theme = useTheme();

    const handleConnectClick = React.useCallback((e: React.MouseEvent) => {
        onConnectToggle(e, cluster);
    }, [onConnectToggle, cluster]);

    const handleEditClick = React.useCallback((e: React.MouseEvent) => {
        onEdit(e, cluster);
    }, [onEdit, cluster]);

    const handleDeleteClick = React.useCallback((e: React.MouseEvent) => {
        onDelete(e, cluster);
    }, [onDelete, cluster]);

    return (
        <ListItemButton
            selected={isActive}
            onClick={(e) => isActive ? null : handleConnectClick(e)}
            sx={{
                py: 1.25, px: 3, borderBottom: '1px solid', borderColor: 'divider',
                borderLeft: isActive ? '3px solid' : '3px solid transparent',
                borderLeftColor: isActive ? 'primary.main' : 'transparent',
                transition: 'background-color 0.15s ease',
                minHeight: 80, // Prevent layout jumps
                '&.Mui-selected': {
                    bgcolor: alpha(theme.palette.primary.main, 0.06),
                    '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.1) }
                }
            }}
        >
            <ListItemIcon sx={{ minWidth: 32 }}>
                <ClusterIcon color={isActive ? "primary" : "disabled"} sx={{ fontSize: 20 }} />
            </ListItemIcon>
            <ListItemText
                primary={
                    <Stack direction="row" alignItems="center" spacing={0.75}>
                        <Typography variant="body2" fontWeight={600} sx={{ color: isActive ? 'primary.main' : 'text.primary', fontSize: '0.82rem' }}>
                            {cluster.name}
                        </Typography>
                        <Chip
                            label={cluster.environment} size="small"
                            sx={{
                                height: 16, fontSize: '0.55rem', fontWeight: 700,
                                bgcolor: isActive ? 'primary.main' : 'action.hover',
                                color: isActive ? 'white' : 'text.secondary',
                                letterSpacing: '0.03em'
                            }}
                        />
                    </Stack>
                }
                secondary={
                    <Stack spacing={0.5} sx={{ mt: 0.5 }}>
                        <Typography variant="caption" sx={{ fontFamily: 'monospace', opacity: 0.6, fontSize: '0.68rem', color: 'text.secondary', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '170px' }}>
                            {cluster.bootstrap_servers.split(',')[0]}
                        </Typography>
                        <Stack direction="row" spacing={0.5} alignItems="center" flexWrap="wrap">
                            <Chip
                                label={cluster.security_protocol.replace('Sasl', 'SASL_').toUpperCase()}
                                size="small"
                                sx={{ height: 14, fontSize: '0.5rem', fontWeight: 700, bgcolor: alpha(theme.palette.info.main, 0.1), color: 'info.main', letterSpacing: '0.04em' }}
                            />
                        </Stack>
                    </Stack>
                }
                disableTypography
            />
            <Stack direction="row" spacing={0}>
                <IconButton size="small" onClick={handleEditClick} sx={{ opacity: 0.3, '&:hover': { opacity: 1, color: 'primary.main' } }}><EditIcon sx={{ fontSize: 16 }} /></IconButton>
                <IconButton size="small" onClick={handleDeleteClick} sx={{ opacity: 0.3, '&:hover': { opacity: 1, color: 'error.main' } }}><DeleteIcon sx={{ fontSize: 16 }} /></IconButton>
                <IconButton
                    size="small" onClick={handleConnectClick} color={isActive ? "success" : "default"} disabled={isConnecting}
                    sx={{
                        width: 32, height: 32,
                        bgcolor: isActive ? alpha('#10b981', 0.1) : 'transparent',
                        '&:hover': { bgcolor: isActive ? alpha('#10b981', 0.2) : 'action.hover' }
                    }}
                >
                    {isConnecting ? <CircularProgress size={16} /> : isActive ? <DisconnectIcon sx={{ fontSize: 18 }} /> : <ConnectIcon sx={{ fontSize: 18 }} />}
                </IconButton>
            </Stack>
        </ListItemButton>
    );
});
