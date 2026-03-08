import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
    Box, Typography, Stack, Card, CardContent, FormControl, Select, MenuItem, InputLabel,
    TextField, Table, TableBody, TableCell, TableHead, TableRow, TablePagination,
    alpha, useTheme, IconButton, Tooltip, Dialog, DialogTitle, DialogContent, Tabs, Tab,
    CircularProgress, Chip, InputAdornment, List, ListItem, ListItemButton, ListItemText, useMediaQuery
} from '@mui/material';
import {
    SearchRounded as SearchIcon,
    VisibilityRounded as ViewIcon,
    CodeRounded as CodeIcon,
    DataObjectRounded as JsonIcon,
    HistoryRounded as HistoryIcon,
    InfoRounded as InfoIcon,
    TopicRounded as TopicIcon,
    ClearRounded as ClearIcon,
    FilterListRounded as FilterIcon
} from '@mui/icons-material';
import { useKafka, ConsumedMessage } from '../../store/KafkaContext';
import { invoke } from '@tauri-apps/api/core';
import { tryFormatJson } from '../publisher/types';

interface ConsumerTopic {
    name: string;
    partitions: number;
}

const DataBrowserView: React.FC = () => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));
    const { activeCluster } = useKafka();

    // Left Column State
    const [topics, setTopics] = useState<ConsumerTopic[]>([]);
    const [topicSearch, setTopicSearch] = useState('');
    const [selectedTopic, setSelectedTopic] = useState<string>('');

    // Right Column Form State
    const [partition, setPartition] = useState<string>('all');
    const [offsetType, setOffsetType] = useState<string>('earliest');
    const [customOffset, setCustomOffset] = useState<string>('0');

    // Right Column Data State
    const [messages, setMessages] = useState<ConsumedMessage[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Right Column Filters State
    const [searchQuery, setSearchQuery] = useState('');

    // Pagination
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(15);

    // Dialog Data
    const [selectedMessage, setSelectedMessage] = useState<ConsumedMessage | null>(null);
    const [msgTab, setMsgTab] = useState(0);

    // Fetch topics on mount or cluster change
    useEffect(() => {
        if (!activeCluster) return;
        invoke<ConsumerTopic[]>('get_topics', { id: activeCluster.id })
            .then((t: ConsumerTopic[]) => {
                const userTopics = t.filter((x: ConsumerTopic) => !x.name.startsWith('_')).sort((a, b) => a.name.localeCompare(b.name));
                setTopics(userTopics);
                if (userTopics.length > 0) {
                    setSelectedTopic(userTopics[0].name);
                }
            })
            .catch(console.error);
    }, [activeCluster]);

    // Derived states
    const filteredTopics = useMemo(() => {
        if (!topicSearch.trim()) return topics;
        const q = topicSearch.toLowerCase();
        return topics.filter(t => t.name.toLowerCase().includes(q));
    }, [topics, topicSearch]);

    const displayMessages = useMemo(() => {
        let result = messages;

        // Text Search Filter (Key or Value)
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            result = result.filter(m =>
                (m.key && m.key.toLowerCase().includes(q)) ||
                (m.value && m.value.toLowerCase().includes(q))
            );
        }

        return result;
    }, [messages, searchQuery]);

    // Reset Form when Topic changes
    useEffect(() => {
        setPartition('all');
        setOffsetType('earliest');
        setCustomOffset('0');
        setMessages([]);
        setSearchQuery('');
        setError(null);
        setPage(0);
    }, [selectedTopic]);

    // Reset pagination when data changes
    useEffect(() => {
        setPage(0);
    }, [displayMessages.length]);

    const handleFetch = useCallback(async () => {
        if (!activeCluster || !selectedTopic) return;
        setLoading(true);
        setError(null);
        setMessages([]);

        try {
            const topicInfo = topics.find(t => t.name === selectedTopic);
            const numPartitions = topicInfo ? topicInfo.partitions : 1;

            const reqs = [];
            const offsetVal = offsetType === 'earliest' ? -1 : offsetType === 'latest' ? -2 : parseInt(customOffset || '0', 10);

            if (partition === 'all') {
                for (let i = 0; i < numPartitions; i++) {
                    reqs.push({ topic: selectedTopic, partition: i, offset: offsetVal });
                }
            } else {
                reqs.push({ topic: selectedTopic, partition: parseInt(partition, 10), offset: offsetVal });
            }

            const batch = await invoke<ConsumedMessage[]>('fetch_messages', {
                clusterId: activeCluster.id,
                requests: reqs,
                maxBytes: 1048576, // up to 1MB of messages
            });

            // Sort by timestamp descending so newest are on top
            batch.sort((a, b) => b.timestamp_ms - a.timestamp_ms);
            setMessages(batch);

            if (batch.length === 0) {
                setError("No messages found at the specified offset.");
            }
        } catch (e) {
            setError(String(e));
        } finally {
            setLoading(false);
        }
    }, [activeCluster, selectedTopic, topics, partition, offsetType, customOffset]);

    useEffect(() => {
        if (!selectedTopic) return;
        const timer = setTimeout(() => {
            handleFetch();
        }, 300);
        return () => clearTimeout(timer);
    }, [selectedTopic, partition, offsetType, customOffset, handleFetch]);

    if (!activeCluster) {
        return (
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 2 }}>
                <Box sx={{ fontSize: 48 }}>🔌</Box>
                <Typography variant="h6" fontWeight={700} sx={{ color: 'primary.main' }}>
                    No Cluster Connected
                </Typography>
                <Typography color="text.secondary">Connect to a cluster from the Clusters tab first.</Typography>
            </Box>
        );
    }

    const paginatedMessages = displayMessages.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
    const selectedTopicInfo = topics.find(t => t.name === selectedTopic);

    const sidebarJsx = (
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ px: 3, py: 2, borderBottom: '1px solid', borderColor: alpha(theme.palette.divider, 0.04) }}>
                <Stack direction="row" spacing={1} alignItems="center" mb={1.5}>
                    <TopicIcon color="primary" sx={{ fontSize: 20 }} />
                    <Typography variant="overline" fontWeight={900} color="primary.main" sx={{ letterSpacing: '0.15em' }}>
                        EXPLORER DIRECTORY
                    </Typography>
                </Stack>
                <TextField
                    size="small"
                    fullWidth
                    placeholder="Search topics..."
                    value={topicSearch}
                    onChange={(e) => setTopicSearch(e.target.value)}
                    InputProps={{
                        startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 18 }} /></InputAdornment>,
                        endAdornment: topicSearch && (
                            <InputAdornment position="end">
                                <IconButton size="small" onClick={() => setTopicSearch('')}>
                                    <ClearIcon sx={{ fontSize: 16 }} />
                                </IconButton>
                            </InputAdornment>
                        ),
                        sx: { fontSize: '0.85rem', borderRadius: 2 }
                    }}
                />
            </Box>
            <List sx={{ flex: 1, overflow: 'auto', p: 1 }}>
                {filteredTopics.map(t => (
                    <ListItem key={t.name} disablePadding sx={{ mb: 0.5 }}>
                        <ListItemButton
                            selected={selectedTopic === t.name}
                            onClick={() => setSelectedTopic(t.name)}
                            sx={{
                                borderRadius: 2,
                                '&.Mui-selected': {
                                    bgcolor: alpha(theme.palette.primary.main, 0.15),
                                    '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.2) }
                                }
                            }}
                        >
                            <ListItemText
                                primary={t.name}
                                secondary={`${t.partitions} Partition${t.partitions > 1 ? 's' : ''}`}
                                primaryTypographyProps={{ fontSize: '0.85rem', fontWeight: selectedTopic === t.name ? 800 : 600, color: selectedTopic === t.name ? 'primary.main' : 'text.primary', noWrap: true }}
                                secondaryTypographyProps={{ fontSize: '0.7rem', fontWeight: 600 }}
                            />
                        </ListItemButton>
                    </ListItem>
                ))}
                {filteredTopics.length === 0 && (
                    <Box sx={{ p: 3, textAlign: 'center', opacity: 0.5 }}>
                        <Typography variant="body2" fontWeight={600}>No topics found.</Typography>
                    </Box>
                )}
            </List>
        </Box>
    );

    return (
        <Box sx={{
            height: '100%',
            display: 'flex',
            flexDirection: isMobile ? 'column' : 'row',
            bgcolor: 'background.default',
            overflow: 'hidden'
        }}>
            {/* LEFT COLUMN: Topic List (Sidebar Style) */}
            {!isMobile && (
                <Box sx={{
                    width: 420,
                    flexShrink: 0,
                    borderRight: '1px solid',
                    borderColor: 'divider',
                    bgcolor: alpha(theme.palette.background.paper, 0.4),
                    backdropFilter: 'blur(20px)',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column'
                }}>
                    {sidebarJsx}
                </Box>
            )}

            {/* RIGHT COLUMN: Browser Data Container */}
            <Box sx={{
                flex: 1,
                minWidth: 0,
                height: '100%',
                overflow: 'auto',
                display: 'flex',
                flexDirection: 'column',
                pt: 3,
                pb: 3,
                pr: 3,
                pl: 1.5,
                gap: 2.5
            }}>
                {isMobile && sidebarJsx}
                {!selectedTopic ? (
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 2, bgcolor: alpha(theme.palette.background.paper, 0.2), borderRadius: 4, border: '1px dashed', borderColor: alpha(theme.palette.divider, 0.2) }}>
                        <TopicIcon sx={{ fontSize: 48, color: 'text.disabled' }} />
                        <Typography variant="h6" fontWeight={700} color="text.secondary">
                            Select a Topic
                        </Typography>
                        <Typography color="text.secondary" variant="body2" sx={{ opacity: 0.7 }}>
                            Choose a topic from the left directory to query.
                        </Typography>
                    </Box>
                ) : (
                    <>
                        {/* Data Query & Filters */}
                        <Card sx={{
                            flexShrink: 0,
                            border: '1px solid', borderColor: alpha(theme.palette.divider, 0.1),
                            boxShadow: `0 4px 20px -8px ${alpha(theme.palette.common.black, 0.2)}`,
                            borderRadius: 3,
                            bgcolor: alpha(theme.palette.background.paper, 0.6),
                            backdropFilter: 'blur(20px)'
                        }}>
                            <CardContent sx={{ p: '16px !important' }}>
                                <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} alignItems="center">
                                    <Box sx={{ flexShrink: 0, minWidth: 120 }}>
                                        <Typography variant="h6" fontWeight={800} sx={{ lineHeight: 1, mb: 0.5, color: 'primary.main' }}>
                                            {selectedTopic}
                                        </Typography>
                                        <Typography variant="caption" fontWeight={600} color="text.secondary">
                                            {selectedTopicInfo?.partitions || 0} Partitions
                                        </Typography>
                                    </Box>

                                    <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" sx={{ flex: 1, gap: { xs: 1.5, md: 0 } }}>
                                        <FormControl size="small" sx={{ minWidth: 120 }}>
                                            <InputLabel sx={{ fontSize: '0.8rem', fontWeight: 600 }}>PARTITION</InputLabel>
                                            <Select
                                                value={partition}
                                                label="PARTITION"
                                                onChange={(e) => setPartition(e.target.value)}
                                                sx={{ fontWeight: 600, fontSize: '0.85rem' }}
                                            >
                                                <MenuItem value="all" dense sx={{ fontSize: '0.85rem' }}>All Partitions</MenuItem>
                                                {selectedTopicInfo?.partitions ?
                                                    Array.from({ length: selectedTopicInfo.partitions }).map((_, i) => (
                                                        <MenuItem key={i} value={String(i)} dense sx={{ fontSize: '0.85rem' }}>{i}</MenuItem>
                                                    )) : null}
                                            </Select>
                                        </FormControl>

                                        <FormControl size="small" sx={{ minWidth: 130 }}>
                                            <InputLabel sx={{ fontSize: '0.8rem', fontWeight: 600 }}>STARTING OFFSET</InputLabel>
                                            <Select
                                                value={offsetType}
                                                label="STARTING OFFSET"
                                                onChange={(e) => setOffsetType(e.target.value)}
                                                sx={{ fontWeight: 600, fontSize: '0.85rem' }}
                                            >
                                                <MenuItem value="earliest" dense sx={{ fontSize: '0.85rem' }}>Earliest</MenuItem>
                                                <MenuItem value="latest" dense sx={{ fontSize: '0.85rem' }}>Latest</MenuItem>
                                                <MenuItem value="custom" dense sx={{ fontSize: '0.85rem' }}>Custom Index</MenuItem>
                                            </Select>
                                        </FormControl>

                                        {offsetType === 'custom' && (
                                            <TextField
                                                label="INDEX #"
                                                size="small"
                                                value={customOffset}
                                                onChange={(e) => setCustomOffset(e.target.value)}
                                                type="number"
                                                sx={{ width: 90 }}
                                                InputProps={{ sx: { fontSize: '0.85rem', fontWeight: 600 } }}
                                                InputLabelProps={{ sx: { fontSize: '0.8rem', fontWeight: 600 } }}
                                            />
                                        )}

                                        <TextField
                                            size="small"
                                            placeholder="SEARCH BY KEY OR PAYLOAD..."
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            fullWidth
                                            variant="outlined"
                                            disabled={messages.length === 0 && loading}
                                            InputProps={{
                                                startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment>,
                                                endAdornment: searchQuery && (
                                                    <InputAdornment position="end">
                                                        <IconButton size="small" onClick={() => setSearchQuery('')}>
                                                            <ClearIcon sx={{ fontSize: 16 }} />
                                                        </IconButton>
                                                    </InputAdornment>
                                                ),
                                                sx: { borderRadius: 3, bgcolor: alpha(theme.palette.background.paper, 0.4) }
                                            }}
                                            sx={{ flex: 1, minWidth: 200 }}
                                        />
                                        {loading && <CircularProgress size={24} sx={{ ml: 1, flexShrink: 0 }} />}
                                    </Stack>
                                </Stack>
                                {error && (
                                    <Typography color="error" variant="caption" sx={{ mt: 1.5, display: 'block', fontWeight: 600 }}>
                                        {error}
                                    </Typography>
                                )}
                            </CardContent>
                        </Card>

                        {/* Display Table */}
                        <Card sx={{
                            flex: 1,
                            display: 'flex', flexDirection: 'column', overflow: 'hidden',
                            borderRadius: 3,
                            boxShadow: `0 8px 32px -8px ${alpha(theme.palette.common.black, 0.2)}`,
                            border: '1px solid', borderColor: alpha(theme.palette.divider, 0.1),
                            bgcolor: alpha(theme.palette.background.paper, 0.6),
                            backdropFilter: 'blur(20px)'
                        }}>
                            <Box sx={{ flex: 1, overflow: 'auto' }}>
                                <Table size="small" stickyHeader sx={{ '& th': { fontWeight: 800, fontSize: '0.75rem', textTransform: 'uppercase', color: 'text.secondary', bgcolor: alpha(theme.palette.background.paper, 0.9), backdropFilter: 'blur(10px)' } }}>
                                    <TableHead>
                                        <TableRow>
                                            <TableCell sx={{ width: 160 }}>TIMESTAMP</TableCell>
                                            <TableCell sx={{ width: 80 }}>P/O</TableCell>
                                            <TableCell sx={{ width: 120 }}>KEY</TableCell>
                                            <TableCell>PAYLOAD PREVIEW</TableCell>
                                            <TableCell align="right" sx={{ width: 80 }}>DETAILS</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {paginatedMessages.map((msg, i) => (
                                            <TableRow key={`${msg.partition}-${msg.offset}-${i}`} hover sx={{ '& td': { borderColor: alpha(theme.palette.divider, 0.05), py: 0.75 } }}>
                                                <TableCell sx={{ fontSize: '0.75rem', fontWeight: 600, color: 'text.secondary' }}>
                                                    {new Date(msg.timestamp_ms).toLocaleString()}
                                                </TableCell>
                                                <TableCell>
                                                    <Stack direction="row" spacing={0.5} alignItems="center">
                                                        <Chip label={`P${msg.partition}`} size="small" sx={{ height: 18, fontSize: '0.65rem', fontWeight: 800 }} />
                                                        <Typography variant="caption" sx={{ fontWeight: 700, opacity: 0.6 }}>#{msg.offset}</Typography>
                                                    </Stack>
                                                </TableCell>
                                                <TableCell sx={{ fontSize: '0.75rem', fontWeight: 700, color: 'primary.main', maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                    {msg.key || '-'}
                                                </TableCell>
                                                <TableCell sx={{ fontSize: '0.75rem', fontFamily: 'monospace', maxWidth: 400, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', opacity: 0.8 }}>
                                                    {msg.value || '-'}
                                                </TableCell>
                                                <TableCell align="right">
                                                    <Tooltip title="View Message Audit & Data">
                                                        <IconButton size="small" color="primary" onClick={() => setSelectedMessage(msg)}>
                                                            <ViewIcon sx={{ fontSize: 18 }} />
                                                        </IconButton>
                                                    </Tooltip>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                        {messages.length === 0 && !loading && !error && (
                                            <TableRow>
                                                <TableCell colSpan={5} align="center" sx={{ py: 6, color: 'text.secondary' }}>
                                                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1, opacity: 0.5 }}>
                                                        <SearchIcon sx={{ fontSize: 40 }} />
                                                        <Typography variant="body2" fontWeight={600}>Execute a query to fetch browseable messages.</Typography>
                                                    </Box>
                                                </TableCell>
                                            </TableRow>
                                        )}
                                        {messages.length > 0 && displayMessages.length === 0 && (
                                            <TableRow>
                                                <TableCell colSpan={5} align="center" sx={{ py: 6, color: 'text.secondary' }}>
                                                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1, opacity: 0.5 }}>
                                                        <FilterIcon sx={{ fontSize: 40 }} />
                                                        <Typography variant="body2" fontWeight={600}>No items match the current filters.</Typography>
                                                    </Box>
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </Box>
                            {displayMessages.length > 0 && (
                                <Box sx={{ mt: 'auto', borderTop: '1px solid', borderColor: alpha(theme.palette.divider, 0.1), bgcolor: 'background.paper' }}>
                                    <TablePagination
                                        component="div"
                                        count={displayMessages.length}
                                        page={page}
                                        onPageChange={(_, p) => setPage(p)}
                                        rowsPerPage={rowsPerPage}
                                        onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
                                        rowsPerPageOptions={[15, 30, 50, 100]}
                                    />
                                </Box>
                            )}
                        </Card>
                    </>
                )}

                {/* Message Detail Dialog Drawer */}
                <Dialog
                    open={!!selectedMessage}
                    onClose={() => setSelectedMessage(null)}
                    maxWidth="md"
                    fullWidth
                    PaperProps={{
                        sx: {
                            borderRadius: 3,
                            boxShadow: `0 24px 64px -12px ${alpha(theme.palette.common.black, 0.5)}`,
                            bgcolor: 'background.paper',
                            backgroundImage: 'none',
                            border: '1px solid',
                            borderColor: alpha(theme.palette.divider, 0.1)
                        }
                    }}
                >
                    {selectedMessage && (() => {
                        const msg = selectedMessage;
                        return (
                            <>
                                <DialogTitle sx={{ p: 2, pb: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid', borderColor: 'divider' }}>
                                    <Stack direction="row" spacing={1} alignItems="center">
                                        <InfoIcon color="primary" sx={{ fontSize: 24 }} />
                                        <Typography variant="h6" fontWeight={800} letterSpacing="-0.02em" sx={{ textTransform: 'uppercase' }}>
                                            MESSAGE DETAILS
                                        </Typography>
                                    </Stack>
                                    <Box sx={{ display: 'flex', gap: 1 }}>
                                        <Chip label={`Topic: ${msg.topic}`} variant="outlined" size="small" color="primary" sx={{ fontWeight: 700 }} />
                                        <Chip label={`P${msg.partition} • #${msg.offset}`} color="default" size="small" sx={{ fontWeight: 800 }} />
                                    </Box>
                                </DialogTitle>
                                <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}>
                                    <Tabs value={msgTab} onChange={(_, v) => setMsgTab(v)} sx={{ minHeight: 36, '& .MuiTab-root': { minHeight: 36, py: 0, fontWeight: 700, fontSize: '0.75rem' } }}>
                                        <Tab icon={<JsonIcon sx={{ fontSize: 16 }} />} iconPosition="start" label="PAYLOAD" />
                                        <Tab icon={<CodeIcon sx={{ fontSize: 16 }} />} iconPosition="start" label="HEADERS" />
                                        <Tab icon={<HistoryIcon sx={{ fontSize: 16 }} />} iconPosition="start" label="AUDIT INFO" />
                                    </Tabs>
                                </Box>
                                <DialogContent sx={{ p: 2, bgcolor: alpha(theme.palette.background.default, 0.5), minHeight: 300 }}>
                                    {msgTab === 0 && (
                                        <Box sx={{
                                            p: 2, bgcolor: '#1E1E1E', borderRadius: 2, color: '#D4D4D4',
                                            fontFamily: 'monospace', fontSize: '0.8rem', whiteSpace: 'pre-wrap',
                                            wordBreak: 'break-all', overflow: 'auto', maxHeight: 400,
                                            boxShadow: 'inset 0 2px 10px rgba(0,0,0,0.2)'
                                        }}>
                                            {tryFormatJson(msg.value || '')}
                                        </Box>
                                    )}
                                    {msgTab === 1 && (
                                        <Box>
                                            {msg.headers.length === 0 ? (
                                                <Typography color="text.secondary" align="center" sx={{ py: 4, fontWeight: 600 }}>No custom headers available on this message.</Typography>
                                            ) : (
                                                <Table size="small">
                                                    <TableBody>
                                                        {msg.headers.map(([k, v], i) => (
                                                            <TableRow key={i}>
                                                                <TableCell sx={{ fontWeight: 700, width: '30%', borderBottom: '1px dashed', borderColor: 'divider' }}>{k}</TableCell>
                                                                <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.8rem', borderBottom: '1px dashed', borderColor: 'divider' }}>{v}</TableCell>
                                                            </TableRow>
                                                        ))}
                                                    </TableBody>
                                                </Table>
                                            )}
                                        </Box>
                                    )}
                                    {msgTab === 2 && (
                                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                            <Card variant="outlined" sx={{ bgcolor: alpha(theme.palette.background.paper, 0.5) }}>
                                                <CardContent sx={{ p: '16px !important', display: 'flex', flexDirection: 'column', gap: 1 }}>
                                                    <Stack direction="row" justifyContent="space-between">
                                                        <Typography variant="body2" color="text.secondary" fontWeight={600}>Ingestion Timestamp</Typography>
                                                        <Typography variant="body2" fontWeight={700}>{new Date(msg.timestamp_ms).toLocaleString()} <span style={{ opacity: 0.5 }}>({msg.timestamp_ms})</span></Typography>
                                                    </Stack>
                                                    <Stack direction="row" justifyContent="space-between">
                                                        <Typography variant="body2" color="text.secondary" fontWeight={600}>Partition Allocation</Typography>
                                                        <Typography variant="body2" fontWeight={700}>Partition {msg.partition}</Typography>
                                                    </Stack>
                                                    <Stack direction="row" justifyContent="space-between">
                                                        <Typography variant="body2" color="text.secondary" fontWeight={600}>Committed Offset</Typography>
                                                        <Typography variant="body2" fontWeight={700}>#{msg.offset}</Typography>
                                                    </Stack>
                                                    <Stack direction="row" justifyContent="space-between">
                                                        <Typography variant="body2" color="text.secondary" fontWeight={600}>Key Hash</Typography>
                                                        <Typography variant="body2" fontWeight={700} fontFamily="monospace">{msg.key || 'Null / Undefined'}</Typography>
                                                    </Stack>
                                                    <Stack direction="row" justifyContent="space-between">
                                                        <Typography variant="body2" color="text.secondary" fontWeight={600}>Payload Size</Typography>
                                                        <Typography variant="body2" fontWeight={700}>{String(msg.value).length} bytes</Typography>
                                                    </Stack>
                                                </CardContent>
                                            </Card>
                                        </Box>
                                    )}
                                </DialogContent>
                            </>
                        );
                    })()}
                </Dialog>
            </Box>
        </Box>
    );
};

export default DataBrowserView;
