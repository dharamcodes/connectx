import React, { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Card,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    InputAdornment,
    IconButton,
    Stack,
    CircularProgress,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Tabs,
    Tab,
    Divider,
    Chip,
    Tooltip,
    Grid,
    Paper,
    LinearProgress,
    alpha,
    TablePagination
} from '@mui/material';
import {
    Search as SearchIcon,
    Add as AddIcon,
    RemoveRedEye as ViewIcon,
    Delete as DeleteIcon,
    Topic as TopicIcon,
    Refresh as RefreshIcon,
    Edit as EditIcon,
    Save as SaveIcon,
    InfoOutlined as InfoIcon,
    Settings as SettingsIcon,
    Timer as TimerIcon,
    Speed as SpeedIcon,
    Security as SecurityIcon
} from '@mui/icons-material';
import { invoke } from '@tauri-apps/api/core';

import { useKafka } from '../../store/KafkaContext';

interface Topic {
    name: string;
    partitions: number;
    replication_factor?: number;
    cleanup_policy: string;
    retention_ms: number;
    is_internal: boolean;
    size_bytes: number;
    status: string;
    created_at: number;
    updated_at: number;
    created_by: string;

    // Detailed metadata
    min_isr: number;
    segment_size: number;
    compression_type: string;
    message_timestamp_type: string;
    partitions_list: Partition[];

    // Metrics
    messages_in_sec: number;
    messages_out_sec: number;
    bytes_in_sec: number;
    bytes_out_sec: number;
}

interface Partition {
    id: number;
    leader: number;
    replicas: number[];
    isr: number[];
    offline_replicas: number[];
    high_watermark: number;
    log_end_offset: number;
    size_bytes: number;
}

interface ConfigEntry {
    name: string;
    value: string;
    source: string;
    is_sensitive: boolean;
    is_read_only?: boolean;
}

interface TopicListProps {
    paginated?: boolean;
    defaultPageSize?: number;
    refreshTrigger?: number;
    onTopicChange?: () => void;
}

const CONFIG_GROUPS = {
    general: [
        { key: 'cleanup.policy', label: 'Cleanup Policy', placeholder: 'delete or compact', type: 'select', options: ['delete', 'compact'] },
        { key: 'compression.type', label: 'Compression Type', placeholder: 'producer, lz4, gzip, snappy, zstd, uncompressed', type: 'select', options: ['producer', 'uncompressed', 'gzip', 'snappy', 'lz4', 'zstd'] },
    ],
    retention: [
        { key: 'retention.ms', label: 'Retention Time (ms)', placeholder: '604800000 (7 days)', type: 'number' },
        { key: 'retention.bytes', label: 'Retention Bytes', placeholder: '-1 (infinite)', type: 'number' },
        { key: 'delete.retention.ms', label: 'Delete Retention (ms)', placeholder: '86400000 (1 day)', type: 'number' },
        { key: 'segment.ms', label: 'Segment Time (ms)', placeholder: '604800000 (7 days)', type: 'number' },
    ],
    performance: [
        { key: 'max.message.bytes', label: 'Max Message Bytes', placeholder: '1048588', type: 'number' },
        { key: 'min.insync.replicas', label: 'Min In-Sync Replicas', placeholder: '1', type: 'number' },
        { key: 'unclean.leader.election.enable', label: 'Unclean Leader Election', placeholder: 'false', type: 'boolean' },
    ]
};

const TopicList: React.FC<TopicListProps> = ({
    paginated = false,
    defaultPageSize = 10,
    refreshTrigger = 0,
    onTopicChange
}) => {
    const { activeCluster } = useKafka();
    const [topics, setTopics] = useState<Topic[]>([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    // Pagination State
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(defaultPageSize);

    const handleChangePage = (_event: unknown, newPage: number) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    useEffect(() => {
        if (activeCluster) {
            loadTopics();
        } else {
            setTopics([]);
        }
    }, [activeCluster, refreshTrigger]);

    const loadTopics = async () => {
        if (!activeCluster) return;
        setLoading(true);
        try {
            const result: Topic[] = await invoke('get_topics', { id: activeCluster.id });
            setTopics(result);
        } catch (error) {
            console.error('Failed to load topics:', error);
        } finally {
            setLoading(false);
        }
    };

    // Creation/Edit State
    const [createOpen, setCreateOpen] = useState(false);
    const [editOpen, setEditOpen] = useState(false);
    const [formTab, setFormTab] = useState(0);
    const [newTopicName, setNewTopicName] = useState('');
    const [partitions, setPartitions] = useState<number | string>(1);
    const [replicationFactor, setReplicationFactor] = useState<number | string>(1);
    const [customConfigs, setCustomConfigs] = useState<{ [key: string]: string }>({});

    // View State
    const [viewOpen, setViewOpen] = useState(false);
    const [viewTab, setViewTab] = useState(0);
    const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);
    const [topicConfigs, setTopicConfigs] = useState<ConfigEntry[]>([]);
    const [fetchingConfigs, setFetchingConfigs] = useState(false);

    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
    const [topicToDelete, setTopicToDelete] = useState<string | null>(null);

    // Advanced Config Entry
    const [newConfigKey, setNewConfigKey] = useState('');
    const [newConfigValue, setNewConfigValue] = useState('');

    const handleConfigChange = (key: string, value: string) => {
        setCustomConfigs(prev => ({ ...prev, [key]: value }));
    };

    const handleAddAdvancedConfig = () => {
        if (!newConfigKey.trim()) return;
        setCustomConfigs(prev => ({ ...prev, [newConfigKey.trim()]: newConfigValue }));
        setNewConfigKey('');
        setNewConfigValue('');
    };

    const handleRemoveAdvancedConfig = (key: string) => {
        setCustomConfigs(prev => {
            const next = { ...prev };
            delete next[key];
            return next;
        });
    };

    const resetForm = () => {
        setNewTopicName('');
        setPartitions(1);
        setReplicationFactor(1);
        setCustomConfigs({});
        setFormTab(0);
        setNewConfigKey('');
        setNewConfigValue('');
    };

    const handleOpenCreate = () => {
        resetForm();
        setCreateOpen(true);
    };

    const handleCreate = async () => {
        if (!activeCluster || !newTopicName) return;

        // Close immediately for better UX
        setCreateOpen(false);

        try {
            await invoke('create_topic', {
                id: activeCluster.id,
                name: newTopicName,
                partitions: Number(partitions),
                replicationFactor: Number(replicationFactor),
                configs: customConfigs
            });
            resetForm();
            loadTopics();
            if (onTopicChange) onTopicChange();
        } catch (error) {
            console.error('Failed to create topic:', error);
            alert(`Failed to create topic: ${error}`);
            // If failed, we might want to re-open, but for now just alert.
            // setCreateOpen(true); 
        }
    };

    const handleDeleteRequest = (topicName: string) => {
        setTopicToDelete(topicName);
        setDeleteConfirmOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!activeCluster || !topicToDelete) return;
        setDeleting(true);
        try {
            await invoke('delete_topic', { id: activeCluster.id, name: topicToDelete });
            loadTopics();
            if (onTopicChange) onTopicChange();
            setDeleteConfirmOpen(false);
            setTopicToDelete(null);
        } catch (error) {
            console.error('Failed to delete topic:', error);
            alert(`Failed to delete topic: ${error}`);
        } finally {
            setDeleting(false);
        }
    };

    const handleViewDetails = async (topic: Topic) => {
        setSelectedTopic(topic);
        setViewOpen(true);
        setFetchingConfigs(true);
        try {
            const configs: ConfigEntry[] = await invoke('get_topic_configs', {
                id: activeCluster?.id,
                name: topic.name
            });
            setTopicConfigs(configs);
        } catch (error) {
            console.error('Failed to fetch configs:', error);
        } finally {
            setFetchingConfigs(false);
        }
    };

    const handleOpenEdit = async (topic: Topic) => {
        resetForm();
        setSelectedTopic(topic);
        setNewTopicName(topic.name);
        setPartitions(topic.partitions);
        setReplicationFactor(topic.replication_factor || 1);
        setEditOpen(true);
        setFetchingConfigs(true);
        try {
            const configs: ConfigEntry[] = await invoke('get_topic_configs', {
                id: activeCluster?.id,
                name: topic.name
            });
            const editable: Record<string, string> = {};
            configs.forEach(c => {
                if (!c.is_read_only) editable[c.name] = c.value;
            });
            setCustomConfigs(editable);
        } catch (error) {
            console.error('Failed to fetch configs for edit:', error);
        } finally {
            setFetchingConfigs(false);
        }
    };

    const handleSaveConfigs = async () => {
        if (!activeCluster || !selectedTopic) return;
        setSaving(true);
        try {
            await invoke('update_topic_configs', {
                id: activeCluster.id,
                name: selectedTopic.name,
                configs: customConfigs
            });
            setEditOpen(false);
            loadTopics();
        } catch (error) {
            console.error('Failed to update configs:', error);
            alert(`Failed to update configs: ${error}`);
        } finally {
            setSaving(false);
        }
    };

    const renderTopicForm = (isEdit: boolean) => (
        <Box sx={{ mt: 2 }}>
            <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
                <Tabs value={formTab} onChange={(_, v) => setFormTab(v)}>
                    <Tab icon={<SettingsIcon sx={{ fontSize: 18 }} />} label="General" iconPosition="start" />
                    <Tab icon={<TimerIcon sx={{ fontSize: 18 }} />} label="Retention" iconPosition="start" />
                    <Tab icon={<SpeedIcon sx={{ fontSize: 18 }} />} label="Performance" iconPosition="start" />
                    <Tab icon={<SecurityIcon sx={{ fontSize: 18 }} />} label="Advanced" iconPosition="start" />
                </Tabs>
            </Box>

            {formTab === 0 && (
                <Grid container spacing={3}>
                    <Grid size={12}>
                        <TextField
                            label="Topic Name"
                            fullWidth
                            value={newTopicName}
                            onChange={(e) => setNewTopicName(e.target.value)}
                            disabled={isEdit}
                            autoFocus={!isEdit}
                            variant="outlined"
                            placeholder="e.g. user-events-v1"
                            helperText={isEdit ? "Topic name cannot be changed" : ""}
                        />
                    </Grid>
                    <Grid size={6}>
                        <TextField
                            label="Partitions"
                            type="number"
                            fullWidth
                            value={partitions}
                            onChange={(e) => setPartitions(Number(e.target.value))}
                            disabled={isEdit}
                            inputProps={{ min: 1 }}
                            helperText={isEdit ? "Use Partition Management for changes" : ""}
                        />
                    </Grid>
                    <Grid size={6}>
                        <TextField
                            label="Replication Factor"
                            type="number"
                            fullWidth
                            value={replicationFactor}
                            onChange={(e) => setReplicationFactor(Number(e.target.value))}
                            disabled={isEdit}
                            inputProps={{ min: 1 }}
                        />
                    </Grid>
                    {CONFIG_GROUPS.general.map(conf => (
                        <Grid size={6} key={conf.key}>
                            <TextField
                                label={conf.label}
                                fullWidth
                                select={conf.type === 'select'}
                                placeholder={conf.placeholder}
                                value={customConfigs[conf.key] || ''}
                                onChange={(e) => handleConfigChange(conf.key, e.target.value)}
                                SelectProps={{ native: true }}
                            >
                                <option value="">Default</option>
                                {conf.options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                            </TextField>
                        </Grid>
                    ))}
                </Grid>
            )}

            {formTab === 1 && (
                <Grid container spacing={3}>
                    {CONFIG_GROUPS.retention.map(conf => (
                        <Grid size={6} key={conf.key}>
                            <TextField
                                label={conf.label}
                                fullWidth
                                type={conf.type}
                                placeholder={conf.placeholder}
                                value={customConfigs[conf.key] || ''}
                                onChange={(e) => handleConfigChange(conf.key, e.target.value)}
                            />
                        </Grid>
                    ))}
                </Grid>
            )}

            {formTab === 2 && (
                <Grid container spacing={3}>
                    {CONFIG_GROUPS.performance.map(conf => (
                        <Grid size={6} key={conf.key}>
                            <TextField
                                label={conf.label}
                                fullWidth
                                select={conf.type === 'boolean'}
                                placeholder={conf.placeholder}
                                value={customConfigs[conf.key] || ''}
                                onChange={(e) => handleConfigChange(conf.key, e.target.value)}
                                SelectProps={conf.type === 'boolean' ? { native: true } : undefined}
                            >
                                {conf.type === 'boolean' && (
                                    <>
                                        <option value="">Default</option>
                                        <option value="true">True</option>
                                        <option value="false">False</option>
                                    </>
                                )}
                            </TextField>
                        </Grid>
                    ))}
                </Grid>
            )}

            {formTab === 3 && (
                <Box>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                        Add custom Kafka configurations or manage advanced metadata.
                    </Typography>

                    <Stack spacing={3}>
                        <Box sx={{ p: 2, bgcolor: 'action.hover', borderRadius: 2, border: 1, borderColor: 'divider' }}>
                            <Typography variant="subtitle2" sx={{ mb: 2 }}>Add New Configuration</Typography>
                            <Grid container spacing={2} alignItems="flex-start">
                                <Grid size={5}>
                                    <TextField
                                        label="Config Key"
                                        fullWidth
                                        size="small"
                                        value={newConfigKey}
                                        onChange={e => setNewConfigKey(e.target.value)}
                                        placeholder="e.g. min.cleanable.dirty.ratio"
                                    />
                                </Grid>
                                <Grid size={5}>
                                    <TextField
                                        label="Value"
                                        fullWidth
                                        size="small"
                                        value={newConfigValue}
                                        onChange={e => setNewConfigValue(e.target.value)}
                                    />
                                </Grid>
                                <Grid size={2}>
                                    <Button
                                        variant="contained"
                                        onClick={handleAddAdvancedConfig}
                                        fullWidth
                                        disabled={!newConfigKey.trim()}
                                        sx={{ height: 40 }}
                                    >
                                        Add
                                    </Button>
                                </Grid>
                            </Grid>
                        </Box>

                        <Box>
                            <Typography variant="subtitle2" sx={{ mb: 1.5 }}>Active Advanced Metadata</Typography>
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                {Object.entries(customConfigs).filter(([k]) => {
                                    // Filter out keys already present in other tabs
                                    const allKeys = [
                                        ...CONFIG_GROUPS.general.map(c => c.key),
                                        ...CONFIG_GROUPS.retention.map(c => c.key),
                                        ...CONFIG_GROUPS.performance.map(c => c.key),
                                    ];
                                    return !allKeys.includes(k);
                                }).length === 0 ? (
                                    <Typography variant="body2" color="text.disabled" sx={{ fontStyle: 'italic', py: 2 }}>
                                        No custom advanced configurations added yet.
                                    </Typography>
                                ) : (
                                    Object.entries(customConfigs)
                                        .filter(([k]) => ![...CONFIG_GROUPS.general.map(c => c.key), ...CONFIG_GROUPS.retention.map(c => c.key), ...CONFIG_GROUPS.performance.map(c => c.key)].includes(k))
                                        .map(([key, value]) => (
                                            <Chip
                                                key={key}
                                                label={`${key}: ${value}`}
                                                onDelete={() => handleRemoveAdvancedConfig(key)}
                                                color="primary"
                                                variant="outlined"
                                                sx={{ borderRadius: 1 }}
                                            />
                                        ))
                                )}
                            </Box>
                        </Box>
                    </Stack>
                </Box>
            )}
        </Box>
    );

    const filteredTopics = topics.filter(t => t.name.toLowerCase().includes(searchTerm.toLowerCase()));

    // Paginated Topics
    const paginatedTopics = paginated
        ? filteredTopics.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
        : filteredTopics;

    return (
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }} sx={{ mb: 1.5, flex: '0 0 auto', gap: 1.5 }}>
                <Box>
                    <Typography variant="h5" sx={{
                        fontWeight: 700,
                        letterSpacing: '0.04em',
                        textTransform: 'uppercase',
                        color: 'primary.main',
                        lineHeight: 1,
                        mb: 0.5
                    }}>
                        Topics
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ letterSpacing: '0.04em', fontSize: '0.62rem' }}>
                        Manage Kafka assets & configurations
                    </Typography>
                </Box>
                <Stack direction="row" spacing={1} sx={{ width: { xs: '100%', sm: 'auto' }, alignItems: 'center' }}>
                    <IconButton
                        size="small"
                        onClick={loadTopics}
                        disabled={loading || !activeCluster}
                        sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 1, width: 28, height: 28 }}
                    >
                        <RefreshIcon sx={{ fontSize: 14 }} />
                    </IconButton>
                    <TextField
                        size="small"
                        placeholder="Search topics…"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <SearchIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                                </InputAdornment>
                            ),
                        }}
                        sx={{ flexGrow: 1, minWidth: { xs: '120px', sm: '200px' } }}
                    />
                    <Button
                        variant="contained"
                        onClick={handleOpenCreate}
                        startIcon={<AddIcon sx={{ fontSize: 14 }} />}
                        disabled={!activeCluster}
                        sx={{ fontWeight: 700, whiteSpace: 'nowrap', fontSize: '0.72rem' }}
                    >
                        New Topic
                    </Button>
                </Stack>
            </Stack>

            <Card sx={{
                border: 'none',
                boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                borderRadius: 1.25,
                overflow: 'hidden',
                flex: 1,
                minHeight: 0,
                display: 'flex',
                flexDirection: 'column'
            }}>
                <TableContainer sx={{ flex: 1, overflow: 'auto' }}>
                    <Table stickyHeader>
                        <TableHead>
                            <TableRow sx={{ '& th': { bgcolor: 'background.paper' } }}>
                                <TableCell sx={{ py: 1.5 }}>Status</TableCell>
                                <TableCell sx={{ py: 1.5 }}>Topic Name</TableCell>
                                <TableCell sx={{ py: 1.5 }}>Partitions</TableCell>
                                <TableCell sx={{ py: 1.5, display: { xs: 'none', sm: 'table-cell' } }}>Cleanup</TableCell>
                                <TableCell sx={{ py: 1.5, display: { xs: 'none', sm: 'table-cell' } }}>Retention</TableCell>
                                <TableCell sx={{ py: 1.5, display: { xs: 'none', md: 'table-cell' } }}>Size</TableCell>
                                <TableCell sx={{ py: 1.5, display: { xs: 'none', lg: 'table-cell' } }}>Created By</TableCell>
                                <TableCell sx={{ py: 1.5, display: { xs: 'none', lg: 'table-cell' } }}>Created</TableCell>
                                <TableCell align="right" sx={{ py: 1.5 }}>Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={9} align="center" sx={{ py: 12 }}>
                                        <CircularProgress size={40} thickness={4} />
                                        <Typography variant="body2" sx={{ mt: 2, color: 'text.secondary', fontWeight: 500 }}>Fetching topics...</Typography>
                                    </TableCell>
                                </TableRow>
                            ) : filteredTopics.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={9} align="center" sx={{ py: 12 }}>
                                        <Box sx={{ opacity: 0.5 }}>
                                            <TopicIcon sx={{ fontSize: 48, mb: 1 }} />
                                            <Typography variant="h6">No topics found</Typography>
                                            <Typography variant="body2">{!activeCluster ? 'Please connect to a cluster' : 'Create your first topic to get started'}</Typography>
                                        </Box>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                paginatedTopics.map(topic => (
                                    <TableRow key={topic.name} sx={{ '&:hover': { bgcolor: 'action.selected' }, transition: 'background-color 0.2s' }}>
                                        <TableCell>
                                            <Chip
                                                label={topic.status}
                                                size="small"
                                                color={topic.status === 'Healthy' ? 'success' : 'warning'}
                                                variant="outlined"
                                                sx={{
                                                    fontWeight: 700,
                                                    fontSize: '0.65rem',
                                                    height: 20,
                                                    bgcolor: topic.status === 'Healthy' ? 'success.light' : 'warning.light',
                                                    color: topic.status === 'Healthy' ? 'success.dark' : 'warning.dark',
                                                    borderColor: 'transparent',
                                                    opacity: 0.8
                                                }}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Stack direction="row" alignItems="center" spacing={1.5}>
                                                <TopicIcon sx={{ fontSize: 20, color: topic.is_internal ? 'text.disabled' : 'primary.main' }} />
                                                <Box>
                                                    <Typography variant="body2" sx={{ fontWeight: 600, color: topic.is_internal ? 'text.secondary' : 'text.primary' }}>
                                                        {topic.name}
                                                    </Typography>
                                                    {topic.is_internal && (
                                                        <Typography variant="caption" sx={{ px: 0.5, py: 0, bgcolor: 'action.hover', borderRadius: 0.5, color: 'text.disabled', fontSize: '0.6rem', fontWeight: 700, textTransform: 'uppercase' }}>
                                                            Internal
                                                        </Typography>
                                                    )}
                                                </Box>
                                            </Stack>
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="body2" fontWeight={600}>{topic.partitions}</Typography>
                                            <Typography variant="caption" color="text.secondary">replicas: {topic.replication_factor}</Typography>
                                        </TableCell>
                                        <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>
                                            <Chip
                                                label={topic.cleanup_policy}
                                                size="small"
                                                variant="outlined"
                                                sx={{ fontSize: '0.7rem', height: 20, bgcolor: 'action.hover', border: 'none', textTransform: 'lowercase' }}
                                            />
                                        </TableCell>
                                        <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>
                                            <Typography variant="body2">{topic.retention_ms ? (topic.retention_ms / (1000 * 60 * 60 * 24)).toFixed(0) + ' days' : 'Infinite'}</Typography>
                                        </TableCell>
                                        <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>
                                            <Typography variant="body2" fontWeight={500}>{(topic.size_bytes / (1024 * 1024)).toFixed(1)} MB</Typography>
                                        </TableCell>
                                        <TableCell sx={{ display: { xs: 'none', lg: 'table-cell' } }}>
                                            <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 600 }}>
                                                {topic.created_by.split('@')[0]}
                                            </Typography>
                                        </TableCell>
                                        <TableCell sx={{ display: { xs: 'none', lg: 'table-cell' } }}>
                                            <Typography variant="caption" sx={{ color: 'text.secondary', whiteSpace: 'nowrap' }}>
                                                {new Date(topic.created_at * 1000).toLocaleDateString()}
                                            </Typography>
                                        </TableCell>
                                        <TableCell align="right">
                                            <Stack direction="row" spacing={0} justifyContent="flex-end">
                                                <Tooltip title="View Details">
                                                    <IconButton size="small" onClick={() => handleViewDetails(topic)} sx={{ color: 'primary.main', '&:hover': { bgcolor: alpha('#3B82F6', 0.1) } }}>
                                                        <ViewIcon fontSize="small" />
                                                    </IconButton>
                                                </Tooltip>
                                                <Tooltip title="Edit Configs">
                                                    <IconButton size="small" onClick={() => handleOpenEdit(topic)} sx={{ color: 'warning.main', '&:hover': { bgcolor: alpha('#F59E0B', 0.1) } }}>
                                                        <EditIcon fontSize="small" />
                                                    </IconButton>
                                                </Tooltip>
                                                <Tooltip title="Delete Topic">
                                                    <IconButton size="small" color="error" onClick={() => handleDeleteRequest(topic.name)} sx={{ '&:hover': { bgcolor: alpha('#EF4444', 0.1) } }}>
                                                        <DeleteIcon fontSize="small" />
                                                    </IconButton>
                                                </Tooltip>
                                            </Stack>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
                {paginated && (
                    <TablePagination
                        rowsPerPageOptions={[5, 10, 25, 50]}
                        component="div"
                        count={filteredTopics.length}
                        rowsPerPage={rowsPerPage}
                        page={page}
                        onPageChange={handleChangePage}
                        onRowsPerPageChange={handleChangeRowsPerPage}
                        sx={{
                            borderTop: 1,
                            borderColor: 'divider',
                            bgcolor: 'action.hover',
                            flex: '0 0 auto',
                            '& .MuiTablePagination-toolbar': {
                                minHeight: 48
                            }
                        }}
                    />
                )}
            </Card>

            {/* View Modal with All Metadata */}
            <Dialog open={viewOpen} onClose={() => setViewOpen(false)} maxWidth="md" fullWidth>
                <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1.5, borderBottom: 1, borderColor: 'divider' }}>
                    <TopicIcon color="primary" sx={{ fontSize: 24 }} />
                    <Box>
                        <Typography variant="h6">{selectedTopic?.name}</Typography>
                        <Typography variant="caption" color="text.secondary">Topic Metadata & Configs</Typography>
                    </Box>
                </DialogTitle>
                <DialogContent sx={{ p: 0, height: 600, display: 'flex', flexDirection: 'column' }}>
                    <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper', position: 'sticky', top: 0, zIndex: 10 }}>
                        <Tabs value={viewTab} onChange={(_, v) => setViewTab(v)} variant="fullWidth">
                            <Tab label="Summary" sx={{ fontWeight: 700 }} />
                            <Tab label="Partitions" sx={{ fontWeight: 700 }} />
                            <Tab label="Configuration" sx={{ fontWeight: 700 }} />
                            <Tab label="Metrics" sx={{ fontWeight: 700 }} />
                        </Tabs>
                    </Box>

                    {fetchingConfigs ? (
                        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                            <CircularProgress size={32} />
                            <Typography variant="body2" sx={{ mt: 2 }}>Fetching configuration from cluster...</Typography>
                        </Box>
                    ) : (
                        <Box sx={{ flex: 1, overflow: 'auto', p: 3 }}>
                            {viewTab === 0 && (
                                <Grid container spacing={3}>
                                    <Grid size={12}>
                                        <Card variant="outlined" sx={{ p: 2, bgcolor: (theme) => alpha(theme.palette.primary.main, 0.03) }}>
                                            <Typography variant="overline" color="text.secondary" fontWeight={700}>Topic Metadata</Typography>
                                            <Grid container spacing={2} sx={{ mt: 1 }}>
                                                <Grid size={3}>
                                                    <Typography variant="caption" color="text.secondary">Status</Typography>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                        <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'success.main' }} />
                                                        <Typography variant="body2" fontWeight={700}>{selectedTopic?.status}</Typography>
                                                    </Box>
                                                </Grid>
                                                <Grid size={3}>
                                                    <Typography variant="caption" color="text.secondary">Identity</Typography>
                                                    <Typography variant="body2" fontWeight={700}>{selectedTopic?.is_internal ? 'Internal' : 'User Topic'}</Typography>
                                                </Grid>
                                                <Grid size={3}>
                                                    <Typography variant="caption" color="text.secondary">Partitions</Typography>
                                                    <Typography variant="body2" fontWeight={700}>{selectedTopic?.partitions}</Typography>
                                                </Grid>
                                                <Grid size={3}>
                                                    <Typography variant="caption" color="text.secondary">Replication</Typography>
                                                    <Typography variant="body2" fontWeight={700}>{selectedTopic?.replication_factor}</Typography>
                                                </Grid>
                                            </Grid>
                                        </Card>
                                    </Grid>

                                    <Grid size={6}>
                                        <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 700 }}>Audit Details</Typography>
                                        <Card variant="outlined" sx={{ p: 2 }}>
                                            <Stack spacing={2}>
                                                <Box>
                                                    <Typography variant="caption" color="text.secondary">Created By</Typography>
                                                    <Typography variant="body2" fontWeight={600} color="primary.main">{selectedTopic?.created_by}</Typography>
                                                </Box>
                                                <Box>
                                                    <Typography variant="caption" color="text.secondary">Created Date</Typography>
                                                    <Typography variant="body2">{selectedTopic?.created_at ? new Date(selectedTopic.created_at * 1000).toLocaleString() : 'N/A'}</Typography>
                                                </Box>
                                                <Box>
                                                    <Typography variant="caption" color="text.secondary">Last Updated</Typography>
                                                    <Typography variant="body2">{selectedTopic?.updated_at ? new Date(selectedTopic.updated_at * 1000).toLocaleString() : 'N/A'}</Typography>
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
                                                    <Typography variant="body2" fontWeight={600}>{selectedTopic?.min_isr ?? 2}</Typography>
                                                </Box>
                                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                                    <Typography variant="caption" color="text.secondary">Segment Size</Typography>
                                                    <Typography variant="body2" fontWeight={600}>1,024 MB</Typography>
                                                </Box>
                                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                                    <Typography variant="caption" color="text.secondary">Compression</Typography>
                                                    <Typography variant="body2" fontWeight={600} sx={{ textTransform: 'capitalize' }}>{selectedTopic?.compression_type}</Typography>
                                                </Box>
                                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                                    <Typography variant="caption" color="text.secondary">Timestamp Type</Typography>
                                                    <Typography variant="body2" fontWeight={600}>{selectedTopic?.message_timestamp_type}</Typography>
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
                                                <TableCell sx={{ fontWeight: 700 }}>HIGH WATERMARK</TableCell>
                                                <TableCell sx={{ fontWeight: 700 }}>OFFSET</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {selectedTopic?.partitions_list?.map((p) => (
                                                <TableRow key={p.id}>
                                                    <TableCell sx={{ fontWeight: 700 }}>{p.id}</TableCell>
                                                    <TableCell>
                                                        <Chip label={`Broker ${p.leader}`} size="small" variant="outlined" color="primary" sx={{ fontWeight: 700 }} />
                                                    </TableCell>
                                                    <TableCell>{p.replicas.join(', ')}</TableCell>
                                                    <TableCell>
                                                        <Box sx={{ display: 'flex', gap: 0.5 }}>
                                                            {p.isr.map(id => (
                                                                <Box key={id} sx={{ px: 0.8, py: 0.2, bgcolor: 'success.light', color: 'success.dark', borderRadius: 1, fontSize: '10px', fontWeight: 800 }}>
                                                                    {id}
                                                                </Box>
                                                            ))}
                                                        </Box>
                                                    </TableCell>
                                                    <TableCell sx={{ fontFamily: 'monospace' }}>{p.high_watermark.toLocaleString()}</TableCell>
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
                                            {topicConfigs.map(c => (
                                                <TableRow key={c.name} sx={{ '&:hover': { bgcolor: 'action.selected' } }}>
                                                    <TableCell sx={{ color: 'primary.main', fontWeight: 500 }}>{c.name}</TableCell>
                                                    <TableCell sx={{
                                                        fontFamily: 'monospace',
                                                        bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.04)' : 'rgba(0, 0, 0, 0.02)',
                                                        borderRadius: 1
                                                    }}>
                                                        {c.is_sensitive ? '********' : c.value}
                                                    </TableCell>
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
                                                    <Typography variant="h4" fontWeight={800}>{selectedTopic?.messages_in_sec}</Typography>
                                                    <Typography variant="caption" color="text.secondary">In / sec</Typography>
                                                </Box>
                                                <Divider orientation="vertical" flexItem />
                                                <Box>
                                                    <Typography variant="h4" fontWeight={800}>{selectedTopic?.messages_out_sec}</Typography>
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
                                                    <Typography variant="h4" fontWeight={800}>{(selectedTopic?.bytes_in_sec ?? 0 / 1024).toFixed(1)}</Typography>
                                                    <Typography variant="caption" color="text.secondary">KB In / sec</Typography>
                                                </Box>
                                                <Divider orientation="vertical" flexItem />
                                                <Box>
                                                    <Typography variant="h4" fontWeight={800}>{(selectedTopic?.bytes_out_sec ?? 0 / 1024).toFixed(1)}</Typography>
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
                                                        <Typography variant="body2" fontWeight={700}>{(selectedTopic?.size_bytes ?? 0 / (1024 * 1024)).toFixed(1)} MB</Typography>
                                                    </Box>
                                                    <LinearProgress variant="determinate" value={70} sx={{ height: 8, borderRadius: 4 }} />
                                                </Box>
                                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                                    <Typography variant="caption" color="text.secondary">Partition Skew</Typography>
                                                    <Typography variant="caption" color="success.main" fontWeight={700}>LOW (1.2%)</Typography>
                                                </Box>
                                            </Stack>
                                        </Card>
                                    </Grid>
                                </Grid>
                            )}
                        </Box>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setViewOpen(false)}>Close</Button>
                </DialogActions>
            </Dialog>

            {/* Unified Form Modal (Create/Edit) */}
            <Dialog
                open={createOpen || editOpen}
                onClose={() => { setCreateOpen(false); setEditOpen(false); }}
                maxWidth="md"
                fullWidth
            >
                <DialogTitle sx={{ borderBottom: 1, borderColor: 'divider' }}>
                    <Typography variant="h6">
                        {createOpen ? 'Create New Topic' : `Edit Topic: ${selectedTopic?.name}`}
                    </Typography>
                </DialogTitle>
                <DialogContent sx={{ p: 4, bgcolor: (theme) => alpha(theme.palette.background.default, 0.5) }}>
                    {fetchingConfigs && editOpen ? (
                        <Box sx={{ py: 8, textAlign: 'center' }}>
                            <CircularProgress size={32} />
                        </Box>
                    ) : (
                        renderTopicForm(editOpen)
                    )}
                </DialogContent>
                <Divider />
                <DialogActions sx={{ px: 3, py: 2 }}>
                    <Button onClick={() => { setCreateOpen(false); setEditOpen(false); }}>Cancel</Button>
                    <Button
                        onClick={createOpen ? handleCreate : handleSaveConfigs}
                        variant="contained"
                        disabled={(createOpen && !newTopicName) || (editOpen && (saving || fetchingConfigs))}
                        size="large"
                        startIcon={editOpen && saving ? <CircularProgress size={20} color="inherit" /> : editOpen ? <SaveIcon /> : <AddIcon />}
                    >
                        {createOpen ? 'Create Topic' : saving ? 'Saving...' : 'Save Changes'}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog
                open={deleteConfirmOpen}
                onClose={() => !deleting && setDeleteConfirmOpen(false)}
            >
                <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1.5, pb: 1 }}>
                    <DeleteIcon color="error" />
                    <Typography variant="h6">Delete Topic?</Typography>
                </DialogTitle>
                <DialogContent>
                    <Typography variant="body2" sx={{ mb: 2 }}>
                        Are you sure you want to delete the topic <strong>{topicToDelete}</strong>?
                    </Typography>
                    <Typography variant="caption" color="error.main" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, fontWeight: 600 }}>
                        <InfoIcon sx={{ fontSize: 16 }} />
                        THIS ACTION CANNOT BE UNDONE.
                    </Typography>
                </DialogContent>
                <DialogActions sx={{ p: 2, pt: 1 }}>
                    <Button onClick={() => setDeleteConfirmOpen(false)} disabled={deleting}>
                        Cancel
                    </Button>
                    <Button
                        onClick={handleConfirmDelete}
                        color="error"
                        variant="contained"
                        disabled={deleting}
                        startIcon={deleting ? <CircularProgress size={16} color="inherit" /> : <DeleteIcon />}
                    >
                        {deleting ? 'Deleting...' : 'Delete Topic'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box >
    );
};

export default TopicList;
