import React from 'react';
import {
    ListItemButton, ListItemIcon, ListItemText, Stack, Typography, Chip, IconButton, CircularProgress, alpha
} from '@mui/material';
import {
    Storage as ClusterIcon, Edit as EditIcon, Delete as DeleteIcon,
    Link as ConnectIcon, LinkOff as DisconnectIcon
} from '@mui/icons-material';
import { Cluster } from '../types';

interface ClusterSidebarItemProps {
    cluster: Cluster;
    isActive: boolean;
    isConnecting: boolean;
    onConnectToggle: (e: React.MouseEvent) => void;
    onEdit: (e: React.MouseEvent) => void;
    onDelete: (e: React.MouseEvent) => void;
}

export const ClusterSidebarItem: React.FC<ClusterSidebarItemProps> = ({
    cluster, isActive, isConnecting, onConnectToggle, onEdit, onDelete
}) => {
    return (
        <ListItemButton
            selected={isActive}
            onClick={(e) => isActive ? null : onConnectToggle(e)}
            sx={{
                py: 1.25, px: 2, borderBottom: '1px solid', borderColor: 'divider',
                borderLeft: isActive ? '3px solid' : '3px solid transparent',
                borderLeftColor: isActive ? 'primary.main' : 'transparent',
                transition: 'all 0.15s ease',
                '&.Mui-selected': {
                    bgcolor: (theme) => alpha(theme.palette.primary.main, 0.06),
                    '&:hover': { bgcolor: (theme) => alpha(theme.palette.primary.main, 0.1) }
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
                secondary={cluster.bootstrap_servers.split(',')[0]}
                secondaryTypographyProps={{ variant: 'caption', sx: { fontFamily: 'monospace', opacity: 0.5, fontSize: '0.68rem' } }}
            />
            <Stack direction="row" spacing={0}>
                <IconButton size="small" onClick={onEdit} sx={{ opacity: 0.3, '&:hover': { opacity: 1, color: 'primary.main' } }}><EditIcon sx={{ fontSize: 16 }} /></IconButton>
                <IconButton size="small" onClick={onDelete} sx={{ opacity: 0.3, '&:hover': { opacity: 1, color: 'error.main' } }}><DeleteIcon sx={{ fontSize: 16 }} /></IconButton>
                <IconButton
                    size="small" onClick={onConnectToggle} color={isActive ? "success" : "default"} disabled={isConnecting}
                    sx={{
                        bgcolor: isActive ? alpha('#10b981', 0.1) : 'transparent',
                        '&:hover': { bgcolor: isActive ? alpha('#10b981', 0.2) : 'action.hover' }
                    }}
                >
                    {isConnecting ? <CircularProgress size={16} /> : isActive ? <DisconnectIcon sx={{ fontSize: 18 }} /> : <ConnectIcon sx={{ fontSize: 18 }} />}
                </IconButton>
            </Stack>
        </ListItemButton>
    );
};
