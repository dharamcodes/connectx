import React from 'react';
import { Card, CardContent, Stack, Box, Typography, Chip, Button, IconButton, CircularProgress } from '@mui/material';
import { StorageRounded as ClusterIcon, LinkRounded as ConnectIcon, LinkOffRounded as DisconnectIcon, EditRounded as EditIcon, DeleteRounded as DeleteIcon } from '@mui/icons-material';
import { Cluster } from '../types';

interface ClusterCardProps {
    cluster: Cluster;
    isActive: boolean;
    isEditing: boolean;
    isConnecting: boolean;
    onConnectToggle: () => void;
    onEdit: () => void;
    onDelete: (e: React.MouseEvent) => void;
}

export const ClusterCard: React.FC<ClusterCardProps> = ({
    cluster, isActive, isEditing, isConnecting, onConnectToggle, onEdit, onDelete
}) => {
    return (
        <Card variant="outlined" sx={{
            position: 'relative',
            borderColor: isActive ? 'success.main' : undefined,
            borderWidth: isActive ? 2 : 1,
            bgcolor: isEditing ? 'action.hover' : undefined
        }}>
            <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 1.5 }}>
                    <Box>
                        <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.5 }}>
                            <ClusterIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                            <Typography fontWeight={700} variant="subtitle2">{cluster.name}</Typography>
                        </Stack>
                        <Chip label={cluster.environment} size="small" sx={{ height: 20, fontSize: '0.7rem', borderRadius: 1 }} />
                    </Box>
                    {isActive && <Chip label="Active" color="success" size="small" sx={{ height: 20, fontSize: '0.7rem' }} />}
                </Stack>

                <Typography variant="caption" sx={{ fontFamily: 'monospace', display: 'block', mb: 2, color: 'text.secondary', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {cluster.bootstrap_servers}
                </Typography>

                <Stack direction="row" spacing={1} alignItems="center">
                    <Button
                        size="small" variant="contained" color={isActive ? 'success' : 'primary'}
                        startIcon={isConnecting ? <CircularProgress size={12} color="inherit" /> : (isActive ? <DisconnectIcon /> : <ConnectIcon />)}
                        onClick={onConnectToggle} disabled={isConnecting} sx={{ flex: 1, fontSize: '0.75rem' }}
                    >
                        {isConnecting ? 'Connecting' : (isActive ? 'Connected' : 'Connect')}
                    </Button>
                    <IconButton size="small" onClick={onEdit} color={isEditing ? 'primary' : 'default'}><EditIcon fontSize="small" /></IconButton>
                    <IconButton size="small" color="error" onClick={onDelete}><DeleteIcon fontSize="small" /></IconButton>
                </Stack>
            </CardContent>
        </Card>
    );
};
