import React from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography,
    Box,
    Tabs,
    Tab,
    Grid,
    Card,
    Stack,
    Chip,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Divider,
    LinearProgress,
    alpha,
    CircularProgress
} from '@mui/material';
import { Topic, ConfigEntry } from '../types';

interface TopicViewDialogProps {
    open: boolean;
    onClose: () => void;
    topic: Topic | null;
    configs: ConfigEntry[];
    loadingConfigs: boolean;
    viewTab: number;
    onTabChange: (tab: number) => void;
}

export const TopicViewDialog: React.FC<TopicViewDialogProps> = ({
    open,
    onClose,
    topic,
    configs,
    loadingConfigs,
    viewTab,
    onTabChange
}) => {
    if (!topic) return null;

    return (
        <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
            <DialogTitle sx={{ borderBottom: 1, borderColor: 'divider', pb: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box>
                        <Stack direction="row" spacing={1} alignItems="center">
                            <Typography variant="h6" fontWeight={800} color="primary">{topic.name}</Typography>
                            {topic.is_internal && <Chip label="Internal" size="small" color="warning" sx={{ height: 20, fontSize: '10px', fontWeight: 800 }} />}
                        </Stack>
                        <Typography variant="caption" color="text.secondary">
                            Created by {topic.created_by} · Updated {new Date(topic.updated_at * 1000).toLocaleString()}
                        </Typography>
                    </Box>
                    <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                        <Tabs value={viewTab} onChange={(_, v) => onTabChange(v)}>
                            <Tab label="Overview" sx={{ fontWeight: 700 }} />
                            <Tab label="Partitions" sx={{ fontWeight: 700 }} />
                            <Tab label="Configuration" sx={{ fontWeight: 700 }} />
                            <Tab label="Metrics" sx={{ fontWeight: 700 }} />
                        </Tabs>
                    </Box>
                </Box>
            </DialogTitle>
            <DialogContent sx={{ p: 0, bgcolor: (theme) => alpha(theme.palette.background.default, 0.4) }}>
                {loadingConfigs && viewTab === 2 ? (
                    <Box sx={{ py: 10, textAlign: 'center' }}><CircularProgress size={32} /></Box>
                ) : (
                    <Box sx={{ p: 3 }}>
                        {viewTab === 0 && (
                            <Grid container spacing={3}>
                                <Grid size={6}>
                                    <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 700 }}>Cluster Details</Typography>
                                    <Card variant="outlined" sx={{ p: 2 }}>
                                        <Stack spacing={2}>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                                <Typography variant="caption" color="text.secondary">Replication Factor</Typography>
                                                <Typography variant="body2" fontWeight={700}>{topic.replication_factor ?? 1}</Typography>
                                            </Box>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                                <Typography variant="caption" color="text.secondary">Cleanup Policy</Typography>
                                                <Chip label={topic.cleanup_policy} size="small" sx={{ height: 20, textTransform: 'uppercase', fontWeight: 700, fontSize: '10px' }} />
                                            </Box>
                                            <Box>
                                                <Typography variant="caption" color="text.secondary">Created Date</Typography>
                                                <Typography variant="body2">{topic.created_at ? new Date(topic.created_at * 1000).toLocaleString() : 'N/A'}</Typography>
                                            </Box>
                                        </Stack>
                                    </Card>
                                </Grid>
                                <Grid size={6}>
                                    <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 700 }}>Advanced Settings</Typography>
                                    <Card variant="outlined" sx={{ p: 2 }}>
                                        <Stack spacing={2}>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                                <Typography variant="caption" color="text.secondary">Min ISR</Typography>
                                                <Typography variant="body2" fontWeight={600}>{topic.min_isr ?? 2}</Typography>
                                            </Box>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                                <Typography variant="caption" color="text.secondary">Compression</Typography>
                                                <Typography variant="body2" fontWeight={600} sx={{ textTransform: 'capitalize' }}>{topic.compression_type}</Typography>
                                            </Box>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                                <Typography variant="caption" color="text.secondary">Timestamp Type</Typography>
                                                <Typography variant="body2" fontWeight={600}>{topic.message_timestamp_type}</Typography>
                                            </Box>
                                        </Stack>
                                    </Card>
                                </Grid>
                            </Grid>
                        )}

                        {viewTab === 1 && (
                            <TableContainer component={Paper} variant="outlined">
                                <Table size="small">
                                    <TableHead>
                                        <TableRow sx={{ bgcolor: 'action.hover' }}>
                                            <TableCell sx={{ fontWeight: 700 }}>ID</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>LEADER</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>REPLICAS</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>ISR</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>OFFSET</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {topic.partitions_list?.map((p) => (
                                            <TableRow key={p.id}>
                                                <TableCell sx={{ fontWeight: 700 }}>{p.id}</TableCell>
                                                <TableCell><Chip label={`Broker ${p.leader}`} size="small" variant="outlined" color="primary" sx={{ fontWeight: 700 }} /></TableCell>
                                                <TableCell>{p.replicas.join(', ')}</TableCell>
                                                <TableCell>
                                                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                                                        {p.isr.map(id => (
                                                            <Box key={id} sx={{ px: 0.8, py: 0.2, bgcolor: 'success.light', color: 'success.dark', borderRadius: 1, fontSize: '10px', fontWeight: 800 }}>{id}</Box>
                                                        ))}
                                                    </Box>
                                                </TableCell>
                                                <TableCell sx={{ fontFamily: 'monospace', fontWeight: 700, color: 'primary.main' }}>{p.log_end_offset.toLocaleString()}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        )}

                        {viewTab === 2 && (
                            <TableContainer component={Paper} variant="outlined">
                                <Table size="small" stickyHeader>
                                    <TableHead>
                                        <TableRow sx={{ bgcolor: 'action.hover' }}>
                                            <TableCell sx={{ fontWeight: 700 }}>KEY</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>VALUE</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>SOURCE</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {configs.map(c => (
                                            <TableRow key={c.name} sx={{ '&:hover': { bgcolor: 'action.selected' } }}>
                                                <TableCell sx={{ color: 'primary.main', fontWeight: 500 }}>{c.name}</TableCell>
                                                <TableCell sx={{ fontFamily: 'monospace', bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.04)' : 'rgba(0, 0, 0, 0.02)', borderRadius: 1 }}>{c.is_sensitive ? '********' : c.value}</TableCell>
                                                <TableCell sx={{ color: 'text.secondary', fontSize: '11px' }}>{c.source || 'DEFAULT'}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        )}

                        {viewTab === 3 && (
                            <Grid container spacing={3}>
                                <Grid size={6}>
                                    <Card variant="outlined" sx={{ p: 3, textAlign: 'center', bgcolor: (theme) => alpha(theme.palette.info.main, 0.05) }}>
                                        <Typography variant="overline" color="info.main" fontWeight={700}>Messages Throughput</Typography>
                                        <Stack direction="row" spacing={4} justifyContent="center" sx={{ mt: 2 }}>
                                            <Box>
                                                <Typography variant="h4" fontWeight={800}>{topic.messages_in_sec}</Typography>
                                                <Typography variant="caption" color="text.secondary">In / sec</Typography>
                                            </Box>
                                            <Divider orientation="vertical" flexItem />
                                            <Box>
                                                <Typography variant="h4" fontWeight={800}>{topic.messages_out_sec}</Typography>
                                                <Typography variant="caption" color="text.secondary">Out / sec</Typography>
                                            </Box>
                                        </Stack>
                                    </Card>
                                </Grid>
                                <Grid size={6}>
                                    <Card variant="outlined" sx={{ p: 3, textAlign: 'center', bgcolor: (theme) => alpha(theme.palette.success.main, 0.05) }}>
                                        <Typography variant="overline" color="success.main" fontWeight={700}>Bytes Throughput</Typography>
                                        <Stack direction="row" spacing={4} justifyContent="center" sx={{ mt: 2 }}>
                                            <Box>
                                                <Typography variant="h4" fontWeight={800}>{(topic.bytes_in_sec / 1024).toFixed(1)}</Typography>
                                                <Typography variant="caption" color="text.secondary">KB In / sec</Typography>
                                            </Box>
                                            <Divider orientation="vertical" flexItem />
                                            <Box>
                                                <Typography variant="h4" fontWeight={800}>{(topic.bytes_out_sec / 1024).toFixed(1)}</Typography>
                                                <Typography variant="caption" color="text.secondary">KB Out / sec</Typography>
                                            </Box>
                                        </Stack>
                                    </Card>
                                </Grid>
                                <Grid size={12}>
                                    <Card variant="outlined" sx={{ p: 3 }}>
                                        <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 2 }}>Storage Distribution</Typography>
                                        <Stack spacing={2}>
                                            <Box>
                                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                                                    <Typography variant="body2">Total Disk Space</Typography>
                                                    <Typography variant="body2" fontWeight={700}>{(topic.size_bytes / (1024 * 1024)).toFixed(1)} MB</Typography>
                                                </Box>
                                                <LinearProgress variant="determinate" value={70} sx={{ height: 8, borderRadius: 4 }} />
                                            </Box>
                                        </Stack>
                                    </Card>
                                </Grid>
                            </Grid>
                        )}
                    </Box>
                )}
            </DialogContent>
            <DialogActions><Button onClick={onClose}>Close</Button></DialogActions>
        </Dialog>
    );
};
