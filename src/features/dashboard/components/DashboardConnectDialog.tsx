import React from 'react';
import {
    Dialog, DialogTitle, DialogContent, Stack, Box, Typography,
    FormControl, Select, MenuItem, Button, alpha
} from '@mui/material';
import { StorageRounded as ClusterIcon } from '@mui/icons-material';
import { Cluster } from '../../clusters/types';

interface DashboardConnectDialogProps {
    open: boolean;
    onClose: () => void;
    clusters: Cluster[];
    selectedBrokerId: string;
    onSelectedBrokerIdChange: (val: string) => void;
    onConnect: () => void;
    onDisconnect: () => void;
    isActive: boolean;
}

export const DashboardConnectDialog: React.FC<DashboardConnectDialogProps> = ({
    open,
    onClose,
    clusters,
    selectedBrokerId,
    onSelectedBrokerIdChange,
    onConnect,
    onDisconnect,
    isActive
}) => {
    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth={false}
            PaperProps={{
                sx: {
                    width: '340px',
                    borderRadius: 3,
                    p: 1.5
                }
            }}
        >
            <DialogTitle sx={{ fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px', fontSize: '0.9rem', px: 1, pb: 1.5 }}>
                Broker Connection
            </DialogTitle>
            <DialogContent sx={{ px: 1, pb: 0.5 }}>
                <Stack spacing={2.5}>
                    <Box>
                        <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', mb: 1, display: 'block', letterSpacing: '0.5px' }}>
                            SELECT TARGET CLUSTER
                        </Typography>
                        <FormControl fullWidth size="small">
                            <Select
                                value={selectedBrokerId}
                                onChange={(e) => onSelectedBrokerIdChange(e.target.value as string)}
                                displayEmpty
                                sx={{ borderRadius: 1.5 }}
                            >
                                <MenuItem value="" disabled>Choose a cluster...</MenuItem>
                                {clusters.map((cluster) => (
                                    <MenuItem key={cluster.id} value={cluster.id}>
                                        <Stack direction="row" alignItems="center" spacing={1.5}>
                                            <ClusterIcon fontSize="small" sx={{ opacity: 0.7 }} />
                                            <Box>
                                                <Typography variant="body2" fontWeight={700}>{cluster.name}</Typography>
                                                <Typography variant="caption" sx={{ fontSize: '0.65rem', opacity: 0.6 }}>{cluster.environment.toUpperCase()}</Typography>
                                            </Box>
                                        </Stack>
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Box>

                    <Button
                        fullWidth
                        variant="contained"
                        color={isActive && selectedBrokerId === clusters.find(c => c.id === selectedBrokerId)?.id ? "success" : "inherit"}
                        disabled={!selectedBrokerId || (isActive && selectedBrokerId === clusters.find(c => c.id === selectedBrokerId)?.id)}
                        onClick={onConnect}
                        sx={{
                            py: 1.2,
                            borderRadius: 1.5,
                            fontWeight: 800,
                            textTransform: 'uppercase',
                            letterSpacing: '1px',
                            ...(!(isActive && selectedBrokerId === clusters.find(c => c.id === selectedBrokerId)?.id) && {
                                bgcolor: (theme: any) => alpha(theme.palette.text.primary, 0.1),
                                color: 'text.primary',
                                '&:hover': { bgcolor: (theme: any) => alpha(theme.palette.text.primary, 0.15) }
                            })
                        }}
                    >
                        {isActive && selectedBrokerId === clusters.find(c => c.id === selectedBrokerId)?.id ? "Connected" : "Connect"}
                    </Button>

                    {isActive && (
                        <Button
                            fullWidth
                            variant="outlined"
                            color="error"
                            onClick={onDisconnect}
                            sx={{
                                py: 1,
                                borderRadius: 1.5,
                                fontWeight: 800,
                                textTransform: 'uppercase',
                                letterSpacing: '1px',
                                borderWidth: 2,
                                '&:hover': { borderWidth: 2 }
                            }}
                        >
                            Disconnect
                        </Button>
                    )}
                </Stack>
            </DialogContent>
        </Dialog>
    );
};
