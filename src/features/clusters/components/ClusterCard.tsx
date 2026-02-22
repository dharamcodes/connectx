import React from 'react';
import { Card, CardContent, Stack, Box, Typography, Chip, Button, IconButton, CircularProgress, alpha, useTheme, Avatar } from '@mui/material';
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

const getEnvColor = (env: string, theme: any) => {
    switch (env.toLowerCase()) {
        case 'production':
        case 'prod':
            return theme.palette.error;
        case 'staging':
        case 'qa':
            return theme.palette.warning;
        case 'development':
        case 'dev':
        case 'local':
            return theme.palette.info;
        default:
            return theme.palette.primary;
    }
};

export const ClusterCard: React.FC<ClusterCardProps> = ({
    cluster, isActive, isEditing, isConnecting, onConnectToggle, onEdit, onDelete
}) => {
    const theme = useTheme();
    const envPalette = getEnvColor(cluster.environment, theme);

    return (
        <Card
            elevation={isActive ? 8 : 2}
            sx={{
                position: 'relative',
                borderRadius: 4,
                overflow: 'hidden',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                bgcolor: theme.palette.mode === 'dark'
                    ? alpha(isActive ? theme.palette.success.main : theme.palette.background.paper, isActive ? 0.05 : 0.6)
                    : alpha(isActive ? theme.palette.success.main : theme.palette.background.paper, isActive ? 0.05 : 0.8),
                backdropFilter: 'blur(10px)',
                border: '1px solid',
                borderColor: isActive
                    ? alpha(theme.palette.success.main, 0.5)
                    : alpha(theme.palette.divider, 0.8),
                ...(isEditing && {
                    borderColor: alpha(theme.palette.primary.main, 0.5),
                    boxShadow: `0 0 0 4px ${alpha(theme.palette.primary.main, 0.1)}`
                }),
                '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: `0 12px 24px -10px ${alpha(isActive ? theme.palette.success.main : theme.palette.primary.main, 0.3)}`,
                    borderColor: isActive ? theme.palette.success.main : alpha(theme.palette.primary.main, 0.5),
                }
            }}
        >
            {/* Top accent line */}
            <Box sx={{
                height: 4,
                width: '100%',
                background: isActive
                    ? `linear-gradient(90deg, ${theme.palette.success.main}, ${theme.palette.success.light})`
                    : `linear-gradient(90deg, ${envPalette.main}, ${envPalette.light})`
            }} />

            <CardContent sx={{ p: 3, pt: 2.5, '&:last-child': { pb: 3 } }}>
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 2 }}>
                    <Stack direction="row" spacing={2} alignItems="center">
                        <Avatar sx={{
                            bgcolor: alpha(envPalette.main, 0.1),
                            color: envPalette.main,
                            width: 44, height: 44,
                            borderRadius: 2.5
                        }}>
                            <ClusterIcon />
                        </Avatar>
                        <Box>
                            <Typography fontWeight={800} variant="h6" sx={{ lineHeight: 1.2, mb: 0.5, letterSpacing: '-0.02em' }}>
                                {cluster.name}
                            </Typography>
                            <Stack direction="row" spacing={1} alignItems="center">
                                <Chip
                                    label={cluster.environment.toUpperCase()}
                                    size="small"
                                    sx={{
                                        height: 20,
                                        fontSize: '0.65rem',
                                        fontWeight: 800,
                                        letterSpacing: '0.05em',
                                        bgcolor: alpha(envPalette.main, 0.1),
                                        color: envPalette.main,
                                        borderRadius: 1,
                                        border: `1px solid ${alpha(envPalette.main, 0.2)}`
                                    }}
                                />
                                {isActive && (
                                    <Chip
                                        label="ACTIVE"
                                        size="small"
                                        sx={{
                                            height: 20,
                                            fontSize: '0.65rem',
                                            fontWeight: 800,
                                            letterSpacing: '0.05em',
                                            bgcolor: alpha(theme.palette.success.main, 0.1),
                                            color: theme.palette.success.main,
                                            border: `1px solid ${alpha(theme.palette.success.main, 0.2)}`,
                                            borderRadius: 1
                                        }}
                                    />
                                )}
                            </Stack>
                        </Box>
                    </Stack>
                </Stack>

                <Box sx={{ mb: 3, p: 1.5, bgcolor: alpha(theme.palette.text.primary, 0.04), borderRadius: 2 }}>
                    <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 700, lineHeight: 1, letterSpacing: '0.05em' }}>
                        BOOTSTRAP SERVERS
                    </Typography>
                    <Typography variant="body2" sx={{
                        fontFamily: 'SFMono-Regular, Consolas, "Liberation Mono", Menlo, monospace',
                        mt: 0.5,
                        color: 'text.primary',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        fontWeight: 500,
                        fontSize: '0.8rem'
                    }}>
                        {cluster.bootstrap_servers}
                    </Typography>
                </Box>

                <Stack direction="row" spacing={1.5} alignItems="center">
                    <Button
                        fullWidth
                        variant={isActive ? "outlined" : "contained"}
                        color={isActive ? "success" : "primary"}
                        startIcon={isConnecting ? <CircularProgress size={16} color="inherit" /> : (isActive ? <DisconnectIcon /> : <ConnectIcon />)}
                        onClick={onConnectToggle}
                        disabled={isConnecting}
                        sx={{
                            borderRadius: 2,
                            py: 1,
                            fontWeight: 700,
                            textTransform: 'none',
                            boxShadow: isActive ? 'none' : `0 4px 12px ${alpha(theme.palette.primary.main, 0.3)}`,
                            '&:hover': {
                                boxShadow: isActive ? 'none' : `0 6px 16px ${alpha(theme.palette.primary.main, 0.4)}`,
                            }
                        }}
                    >
                        {isConnecting ? 'Connecting...' : (isActive ? 'Disconnect' : 'Connect Cluster')}
                    </Button>
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                        <IconButton
                            size="small"
                            onClick={onEdit}
                            sx={{
                                bgcolor: alpha(theme.palette.text.primary, 0.05),
                                borderRadius: 2,
                                '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.1), color: theme.palette.primary.main }
                            }}
                        >
                            <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                            size="small"
                            onClick={(e) => { e.stopPropagation(); onDelete(e); }}
                            sx={{
                                bgcolor: alpha(theme.palette.text.primary, 0.05),
                                borderRadius: 2,
                                '&:hover': { bgcolor: alpha(theme.palette.error.main, 0.1), color: theme.palette.error.main }
                            }}
                        >
                            <DeleteIcon fontSize="small" />
                        </IconButton>
                    </Box>
                </Stack>
            </CardContent>
        </Card>
    );
};
