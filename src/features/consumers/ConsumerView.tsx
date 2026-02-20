import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
    Box, Card, CardContent, Typography, Stack, Button, IconButton,
    Chip, Table, TableBody, TableCell, TableHead, TableRow, TablePagination,
    TextField, Select, MenuItem, FormControl, InputLabel,
    Tooltip, Alert, CircularProgress, OutlinedInput, ListItemText, Checkbox,
    alpha, SelectChangeEvent,
} from '@mui/material';
import {
    PlayArrow as PlayIcon,
    Stop as StopIcon,
    Refresh as RefreshIcon,
    Circle as DotIcon,
    Delete as DeleteIcon,
    GroupAdd as GroupAddIcon,
} from '@mui/icons-material';
import { invoke } from '@tauri-apps/api/core';
import { useKafka } from '../../store/KafkaContext';

interface ConsumerGroup {
    id: string; state: string; members: number; topics: string[];
    total_lag: number; coordinator_id: number; protocol: string;
}
interface Topic { name: string; partitions: number; }
interface Topic { name: string; partitions: number; }
// interface PartitionOffset { partition: number; high_watermark: number; } // For lag calc

const STATE_COLORS: Record<string, string> = {
    Stable: '#10B981', Empty: '#6B7280', Rebalancing: '#F59E0B',
    Dead: '#EF4444', PreparingRebalance: '#F59E0B',
};

const ConsumerView: React.FC = () => {
    const {
        activeCluster,
        isConsuming, activeConsumer, consumerMessages,
        startConsumer, stopConsumer,
    } = useKafka();

    // Groups state
    const [groups, setGroups] = useState<ConsumerGroup[]>([]);
    const [groupsLoading, setGroupsLoading] = useState(false);
    const [groupsError, setGroupsError] = useState<string | null>(null);

    // Topics for dialog
    const [topics, setTopics] = useState<Topic[]>([]);

    // New consumer state
    const [dlgTopic, setDlgTopic] = useState('');
    const [dlgPartition, setDlgPartition] = useState<string>('0');
    const [dlgOffset, setDlgOffset] = useState<string>('latest');
    const [dlgCustomOffset, setDlgCustomOffset] = useState('');
    const [dlgGroup, setDlgGroup] = useState<string>('');
    const [dlgCustomGroup, setDlgCustomGroup] = useState(''); // New custom group input

    // Expanded message row + pagination
    const [expandedMsg, setExpandedMsg] = useState<number | null>(null);
    const [msgPage, setMsgPage] = useState(0);
    const MSG_PER_PAGE = 5;

    // Create group state
    const [cgSelectedExisting, setCgSelectedExisting] = useState('');
    const [cgGroupId, setCgGroupId] = useState('');

    // Group Pagination
    const [groupPage, setGroupPage] = useState(0);
    const GROUPS_PER_PAGE = 5;
    const [cgTopics, setCgTopics] = useState<string[]>([]);
    const [cgProtocol, setCgProtocol] = useState('roundrobin');
    const [cgLoading, setCgLoading] = useState(false);
    const [cgError, setCgError] = useState<string | null>(null);

    const handleSelectExistingGroup = (groupId: string) => {
        setCgSelectedExisting(groupId);
        if (!groupId) {
            setCgGroupId('');
            setCgTopics([]);
            setCgProtocol('roundrobin');
            return;
        }
        const existing = groups.find(g => g.id === groupId);
        if (existing) {
            setCgGroupId(existing.id);
            setCgTopics(existing.topics);
            setCgProtocol(existing.protocol || 'roundrobin');
        }
    };

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const localGroupsRef = useRef<ConsumerGroup[]>([]);

    const fetchGroups = useCallback(async () => {
        if (!activeCluster) return;
        setGroupsLoading(true);
        setGroupsError(null);
        try {
            const data = await invoke<ConsumerGroup[]>('get_consumer_groups', { clusterId: activeCluster.id });
            // Merge: keep locally-created groups that the backend doesn't know about yet
            const backendIds = new Set(data.map(g => g.id));
            const locals = localGroupsRef.current.filter(lg => !backendIds.has(lg.id));
            setGroups([...locals, ...data]);
        } catch (e) {
            setGroupsError(String(e));
        } finally {
            setGroupsLoading(false);
        }
    }, [activeCluster]);

    useEffect(() => {
        fetchGroups();
        if (!activeCluster) return;
        invoke<Topic[]>('get_topics', { id: activeCluster.id })
            .then(t => setTopics(t.filter(x => !x.name.startsWith('_'))))
            .catch(() => { });
        const interval = setInterval(fetchGroups, 10_000);
        return () => clearInterval(interval);
    }, [activeCluster, fetchGroups]);

    // Jump to page 0 (newest) on new incoming messages
    useEffect(() => {
        if (consumerMessages.length > 0) setMsgPage(0);
    }, [consumerMessages.length]);

    const handleCreateGroup = async () => {
        if (!activeCluster || !cgGroupId.trim()) return;
        setCgLoading(true);
        setCgError(null);
        try {
            const newGroup = await invoke<ConsumerGroup>('create_consumer_group', {
                clusterId: activeCluster.id,
                groupId: cgGroupId.trim(),
                topics: cgTopics,
                protocol: cgProtocol,
            });
            localGroupsRef.current = [newGroup, ...localGroupsRef.current];
            setGroups(prev => [newGroup, ...prev]);
            setCgGroupId('');
            setCgTopics([]);
            setCgProtocol('roundrobin');
            setCgSelectedExisting('');
        } catch (e) {
            setCgError(String(e));
        } finally {
            setCgLoading(false);
        }
    };

    const handleStart = () => {
        if (!dlgTopic) return;
        const part = parseInt(dlgPartition, 10);
        const startOff = dlgOffset === 'earliest' ? -1
            : dlgOffset === 'latest' ? -2
                : parseInt(dlgCustomOffset || '0', 10);

        // Use custom group if specified, otherwise dropdown selection
        const finalGroupId = dlgGroup === 'custom' ? dlgCustomGroup.trim() : dlgGroup;

        startConsumer(dlgTopic, part, startOff, finalGroupId || undefined);
        setDlgGroup('');
        setDlgCustomGroup('');
    };

    const handleDeleteGroup = (groupId: string) => {
        setGroups(prev => prev.filter(g => g.id !== groupId));
        localGroupsRef.current = localGroupsRef.current.filter(g => g.id !== groupId);
    };

    const partitionCount = topics.find(t => t.name === dlgTopic)?.partitions ?? 1;

    // ── Live Data Merge Logic ─────────────────────────────────────────────────
    // 1. Fetch High Watermark for active consumer to calculate real-time lag
    const [activeTopicHW, setActiveTopicHW] = useState<number>(0);

    useEffect(() => {
        if (!activeCluster || !activeConsumer || !isConsuming) return;

        const fetchHW = async () => {
            try {
                // We use get_topic_offsets to find the High Watermark
                // It returns a list of TopicPartitionInfo
                const offsets: any[] = await invoke('get_topic_offsets', {
                    clusterId: activeCluster.id,
                    topic: activeConsumer.topic,
                    partitions: [activeConsumer.partition]
                });
                if (offsets.length > 0) {
                    setActiveTopicHW(offsets[0].high_watermark);
                }
            } catch (e) { /* ignore */ }
        };

        fetchHW();
        const interval = setInterval(fetchHW, 2000); // Update lag every 2s
        return () => clearInterval(interval);
    }, [activeCluster, activeConsumer, isConsuming]);

    // 2. Merge active consumer into the groups list
    const displayedGroups = React.useMemo(() => {
        if (!activeConsumer || !activeConsumer.groupId) return groups;

        const gId = activeConsumer.groupId;
        const existingIndex = groups.findIndex(g => g.id === gId);

        // Calculate live lag: HW - currentOffset
        // currentOffset is the NEXT offset to fetch, so lag = HW - currentOffset
        const liveLag = Math.max(0, activeTopicHW - activeConsumer.currentOffset);

        if (existingIndex >= 0) {
            // Update existing group
            const clone = [...groups];
            const existing = clone[existingIndex];
            clone[existingIndex] = {
                ...existing,
                state: 'Stable', // Active = Stable
                members: existing.members + 1, // Add us!
                total_lag: liveLag, // meaningful lag for single partition
                topics: Array.from(new Set([...existing.topics, activeConsumer.topic])),
            };
            return clone;
        } else {
            // Append as new temporary group
            const newGroup: ConsumerGroup = {
                id: gId,
                state: 'Stable',
                members: 1,
                topics: [activeConsumer.topic],
                total_lag: liveLag,
                coordinator_id: 0,
                protocol: 'simple',
            };
            return [newGroup, ...groups];
        }
    }, [groups, activeConsumer, activeTopicHW]);

    // Update stats based on displayedGroups (live) instead of raw 'groups'
    const finalGroups = activeConsumer ? displayedGroups : groups;
    const totalLag = finalGroups.reduce((s, g) => s + g.total_lag, 0);
    const totalMembers = finalGroups.reduce((s, g) => s + g.members, 0);

    return (
        <Box sx={{ height: '100%', overflow: 'hidden', p: { xs: 1.5, sm: 2, md: 2.5 }, display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: { xs: 2, md: 2.5 } }}>

            {/* Left Column (Forms) — 30% */}
            <Stack spacing={2} sx={{ flex: { md: '0 0 30%' }, minWidth: 0, overflow: 'auto' }}>

                {/* 1. Start Consumer Card */}
                <Card>
                    <CardContent>
                        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                            <PlayIcon sx={{ fontSize: 20, color: '#10B981' }} />
                            <Typography variant="subtitle2" fontWeight={800} sx={{ color: '#10B981', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                Start Consumer
                            </Typography>
                        </Stack>
                        <Stack spacing={2}>
                            {/* Consumer Group */}
                            <FormControl fullWidth size="small">
                                <InputLabel>Consumer Group (optional)</InputLabel>
                                <Select
                                    value={dlgGroup}
                                    label="Consumer Group (optional)"
                                    onChange={(e: SelectChangeEvent) => setDlgGroup(e.target.value)}
                                >
                                    <MenuItem value=""><em style={{ opacity: 0.5 }}>— No group —</em></MenuItem>
                                    <MenuItem value="custom" sx={{ color: 'primary.main', fontWeight: 700 }}>+ Enter Custom Name...</MenuItem>
                                    {groups.map(g => (
                                        <MenuItem key={g.id} value={g.id}>
                                            <Stack direction="row" alignItems="center" spacing={1}>
                                                <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: STATE_COLORS[g.state] || '#6B7280', flexShrink: 0 }} />
                                                <Typography variant="body2" sx={{ fontSize: '0.82rem', fontFamily: 'monospace' }}>{g.id}</Typography>
                                                <Chip label={g.state} size="small" sx={{ height: 16, fontSize: '0.6rem', fontWeight: 700, ml: 'auto', color: STATE_COLORS[g.state] || '#6B7280', bgcolor: alpha(STATE_COLORS[g.state] || '#6B7280', 0.1) }} />
                                            </Stack>
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                            {dlgGroup === 'custom' && (
                                <TextField
                                    label="Group Name"
                                    size="small"
                                    fullWidth
                                    value={dlgCustomGroup}
                                    onChange={e => setDlgCustomGroup(e.target.value)}
                                    placeholder="e.g. debug-group-1"
                                />
                            )}
                            <FormControl fullWidth size="small">
                                <InputLabel>Topic *</InputLabel>
                                <Select value={dlgTopic} label="Topic *" onChange={(e: SelectChangeEvent) => { setDlgTopic(e.target.value); setDlgPartition('0'); }}>
                                    {topics.map(t => <MenuItem key={t.name} value={t.name}>{t.name}</MenuItem>)}
                                </Select>
                            </FormControl>
                            <FormControl fullWidth size="small">
                                <InputLabel>Partition</InputLabel>
                                <Select value={dlgPartition} label="Partition" onChange={(e: SelectChangeEvent) => setDlgPartition(e.target.value)}>
                                    {Array.from({ length: partitionCount }, (_, i) => <MenuItem key={i} value={String(i)}>{i}</MenuItem>)}
                                </Select>
                            </FormControl>
                            <FormControl fullWidth size="small">
                                <InputLabel>Start Offset</InputLabel>
                                <Select value={dlgOffset} label="Start Offset" onChange={(e: SelectChangeEvent) => setDlgOffset(e.target.value)}>
                                    <MenuItem value="earliest">Earliest</MenuItem>
                                    <MenuItem value="latest">Latest</MenuItem>
                                    <MenuItem value="specific">Specific offset…</MenuItem>
                                </Select>
                            </FormControl>
                            {dlgOffset === 'specific' && (
                                <TextField label="Offset" type="number" size="small" value={dlgCustomOffset} onChange={e => setDlgCustomOffset(e.target.value)} />
                            )}
                            <Button
                                variant="contained" disabled={!dlgTopic || isConsuming} onClick={handleStart}
                                sx={{ bgcolor: '#10B981', '&:hover': { bgcolor: '#059669' }, mt: 1 }}
                                startIcon={<PlayIcon />}
                                fullWidth
                            >
                                {isConsuming ? 'Consuming...' : 'Start Consumption'}
                            </Button>
                        </Stack>
                    </CardContent>
                </Card>

                {/* 2. Create Group Card */}
                <Card>
                    <CardContent>
                        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                            <GroupAddIcon sx={{ fontSize: 20, color: '#8B5CF6' }} />
                            <Typography variant="subtitle2" fontWeight={800} sx={{ color: '#8B5CF6', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                Create Group
                            </Typography>
                        </Stack>
                        <Stack spacing={2}>
                            {cgError && <Alert severity="error" sx={{ fontSize: '0.8rem' }}>{cgError}</Alert>}
                            <FormControl fullWidth size="small">
                                <InputLabel>Clone Group (Optional)</InputLabel>
                                <Select
                                    value={cgSelectedExisting}
                                    label="Clone Group (Optional)"
                                    onChange={(e: SelectChangeEvent) => handleSelectExistingGroup(e.target.value)}
                                    displayEmpty
                                >
                                    <MenuItem value=""><em style={{ opacity: 0.5 }}>— None —</em></MenuItem>
                                    {groups.map(g => (
                                        <MenuItem key={g.id} value={g.id}>
                                            <Stack direction="row" alignItems="center" spacing={1}>
                                                <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: STATE_COLORS[g.state] || '#6B7280', flexShrink: 0 }} />
                                                <Typography variant="body2" sx={{ fontSize: '0.82rem', fontFamily: 'monospace' }}>{g.id}</Typography>
                                            </Stack>
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                            <TextField
                                label="Group ID *"
                                size="small"
                                fullWidth
                                value={cgGroupId}
                                onChange={e => setCgGroupId(e.target.value)}
                                placeholder="my-group"
                            />
                            <FormControl fullWidth size="small">
                                <InputLabel>Topics</InputLabel>
                                <Select
                                    multiple
                                    value={cgTopics}
                                    onChange={(e) => { const v = e.target.value; setCgTopics(typeof v === 'string' ? v.split(',') : v as string[]); }}
                                    input={<OutlinedInput label="Topics" />}
                                    renderValue={(selected) => (
                                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                            {(selected as string[]).map(v => <Chip key={v} label={v} size="small" sx={{ height: 18, fontSize: '0.65rem', bgcolor: alpha('#6366F1', 0.1), color: '#818CF8' }} />)}
                                        </Box>
                                    )}
                                >
                                    {topics.map(t => (
                                        <MenuItem key={t.name} value={t.name}>
                                            <Checkbox checked={cgTopics.includes(t.name)} size="small" />
                                            <ListItemText primary={t.name} primaryTypographyProps={{ fontSize: '0.82rem' }} />
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                            <FormControl fullWidth size="small">
                                <InputLabel>Protocol</InputLabel>
                                <Select value={cgProtocol} label="Protocol" onChange={(e: SelectChangeEvent) => setCgProtocol(e.target.value)}>
                                    <MenuItem value="roundrobin">Round Robin</MenuItem>
                                    <MenuItem value="range">Range</MenuItem>
                                    <MenuItem value="sticky">Sticky</MenuItem>
                                </Select>
                            </FormControl>
                            <Button
                                variant="contained" disabled={!cgGroupId.trim() || cgLoading} onClick={handleCreateGroup}
                                startIcon={cgLoading ? <CircularProgress size={14} color="inherit" /> : <GroupAddIcon />}
                                sx={{ bgcolor: '#8B5CF6', '&:hover': { bgcolor: '#7C3AED' }, mt: 1 }}
                                fullWidth
                            >
                                {cgLoading ? 'Creating…' : 'Create Group'}
                            </Button>
                        </Stack>
                    </CardContent>
                </Card>
            </Stack>

            {/* Right Column (Tables & Stats) — 70% */}
            <Stack spacing={2} sx={{ flex: { md: '0 0 70%' }, minWidth: 0, height: '100%', overflow: 'hidden' }}>

                {/* Stats Bar */}
                <Stack direction="row" spacing={1.5} sx={{ flexWrap: 'wrap' }}>
                    {[
                        { label: 'Consumer Groups', value: finalGroups.length, color: '#34D399' },
                        { label: 'Total Members', value: totalMembers, color: '#818CF8' },
                        { label: 'Total Lag', value: totalLag.toLocaleString(), color: totalLag > 0 ? '#FBBF24' : '#34D399' },
                        { label: 'Stable Groups', value: finalGroups.filter(g => g.state === 'Stable').length, color: '#38BDF8' },
                    ].map((s, i) => (
                        <Card key={i} sx={{ flex: '1 1 120px', borderLeft: `3px solid ${s.color}` }}>
                            <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                                <Typography variant="caption" sx={{ fontSize: '0.62rem', fontWeight: 700, textTransform: 'uppercase', color: 'text.secondary', letterSpacing: '0.06em' }}>
                                    {s.label}
                                </Typography>
                                <Typography variant="h5" fontWeight={700} sx={{ color: s.color, lineHeight: 1.2, fontSize: { xs: '1.15rem', md: '1.35rem' } }}>{s.value}</Typography>
                            </CardContent>
                        </Card>
                    ))}
                </Stack>

                {/* Consumer Groups Table */}
                <Card sx={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', flex: isConsuming ? '0 0 auto' : 1, maxHeight: isConsuming ? '40%' : '100%' }}>
                    <CardContent sx={{ p: { xs: 1.5, md: 2 }, '&:last-child': { pb: 2 }, flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                            <Typography variant="subtitle2" fontWeight={700} color="primary.main">
                                Consumer Groups
                            </Typography>
                            <Tooltip title="Refresh">
                                <IconButton size="small" onClick={fetchGroups} disabled={groupsLoading}>
                                    {groupsLoading ? <CircularProgress size={14} /> : <RefreshIcon sx={{ fontSize: 16 }} />}
                                </IconButton>
                            </Tooltip>
                        </Stack>

                        {groupsError && <Alert severity="error" sx={{ mb: 2 }}>{groupsError}</Alert>}

                        <Box sx={{ flex: 1, overflow: 'auto' }}>
                            <Table size="small" stickyHeader>
                                <TableHead>
                                    <TableRow>
                                        {['Group ID', 'State', 'Members', 'Topics', 'Total Lag', 'Protocol', ''].map(h => (
                                            <TableCell key={h} sx={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, py: 0.75 }}>{h}</TableCell>
                                        ))}
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {finalGroups.slice(groupPage * GROUPS_PER_PAGE, groupPage * GROUPS_PER_PAGE + GROUPS_PER_PAGE).map(g => (
                                        <TableRow key={g.id} hover>
                                            <TableCell sx={{ fontSize: '0.8rem', fontWeight: 600, fontFamily: 'monospace', py: 1 }}>{g.id}</TableCell>
                                            <TableCell sx={{ py: 1 }}>
                                                <Stack direction="row" alignItems="center" spacing={0.5}>
                                                    <DotIcon sx={{ fontSize: 8, color: STATE_COLORS[g.state] || '#6B7280' }} />
                                                    <Typography variant="caption" fontWeight={700} sx={{ color: STATE_COLORS[g.state] || '#6B7280' }}>{g.state}</Typography>
                                                </Stack>
                                            </TableCell>
                                            <TableCell sx={{ fontSize: '0.8rem', py: 1 }}>{g.members}</TableCell>
                                            <TableCell sx={{ py: 1 }}>
                                                <Stack direction="row" spacing={0.5} flexWrap="wrap">
                                                    {g.topics.slice(0, 2).map(t => <Chip key={t} label={t} size="small" sx={{ fontSize: '0.65rem', height: 18, bgcolor: alpha('#6366F1', 0.1), color: '#818CF8' }} />)}
                                                    {g.topics.length > 2 && <Chip label={`+${g.topics.length - 2}`} size="small" sx={{ fontSize: '0.65rem', height: 18 }} />}
                                                    {g.topics.length === 0 && <Typography variant="caption" color="text.disabled">—</Typography>}
                                                </Stack>
                                            </TableCell>
                                            <TableCell sx={{ py: 1 }}>
                                                <Typography variant="body2" fontWeight={700} sx={{ color: g.total_lag > 0 ? '#F59E0B' : '#10B981' }}>
                                                    {g.total_lag.toLocaleString()}
                                                </Typography>
                                            </TableCell>
                                            <TableCell sx={{ fontSize: '0.75rem', color: 'text.secondary', py: 1 }}>{g.protocol || '—'}</TableCell>
                                            <TableCell sx={{ py: 1 }}>
                                                <Tooltip title="Delete group">
                                                    <IconButton size="small" color="error" onClick={() => handleDeleteGroup(g.id)}>
                                                        <DeleteIcon sx={{ fontSize: 14 }} />
                                                    </IconButton>
                                                </Tooltip>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                    {finalGroups.length === 0 && !groupsLoading && (
                                        <TableRow>
                                            <TableCell colSpan={7} sx={{ textAlign: 'center', py: 4, color: 'text.disabled' }}>No consumer groups found</TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </Box>
                        <TablePagination
                            component="div"
                            count={finalGroups.length}
                            page={groupPage}
                            onPageChange={(_, p) => setGroupPage(p)}
                            rowsPerPage={GROUPS_PER_PAGE}
                            rowsPerPageOptions={[5]}
                            sx={{ borderTop: '1px solid', borderColor: 'divider' }}
                        />
                    </CardContent>
                </Card>

                {/* Live Message Stream — visible when consuming */}
                {(isConsuming || activeConsumer) && (
                    <Card sx={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', borderLeft: `3px solid ${isConsuming ? '#10B981' : '#6B7280'}` }}>
                        <CardContent sx={{ p: { xs: 1.5, md: 2 }, '&:last-child': { pb: 2 }, flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                                <Stack direction="row" spacing={1.5} alignItems="center">
                                    <Typography variant="subtitle2" fontWeight={800} sx={{
                                        color: isConsuming ? 'primary.main' : 'text.secondary',
                                    }}>
                                        Live Stream
                                    </Typography>
                                    {activeConsumer && (
                                        <>
                                            <Chip label={activeConsumer.topic} size="small" sx={{ fontSize: '0.65rem', height: 18, bgcolor: alpha('#6366F1', 0.12), color: '#818CF8' }} />
                                            <Chip label={`P${activeConsumer.partition}`} size="small" sx={{ fontSize: '0.65rem', height: 18 }} />
                                        </>
                                    )}
                                    {isConsuming && (
                                        <DotIcon sx={{ fontSize: 10, color: '#10B981', '@keyframes pulse': { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.3 } }, animation: 'pulse 1.5s infinite' }} />
                                    )}
                                </Stack>
                                <Stack direction="row" spacing={1} alignItems="center">
                                    <Typography variant="caption" color="text.secondary">{consumerMessages.length} messages</Typography>
                                    {isConsuming && (
                                        <Button size="small" variant="outlined" color="error" startIcon={<StopIcon />} onClick={stopConsumer} sx={{ fontSize: '0.72rem' }}>Stop</Button>
                                    )}
                                    <Tooltip title="Delete consumer">
                                        <IconButton size="small" color="error" onClick={() => { stopConsumer(); setMsgPage(0); }}>
                                            <DeleteIcon sx={{ fontSize: 16 }} />
                                        </IconButton>
                                    </Tooltip>
                                </Stack>
                            </Stack>

                            {/* Messages table */}
                            <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 1, flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                                <Box sx={{ flex: 1, overflow: 'auto' }}>
                                    <Table size="small" stickyHeader>
                                        <TableHead>
                                            <TableRow>
                                                {['Offset', 'Partition', 'Timestamp', 'Key', 'Value'].map(h => (
                                                    <TableCell key={h} sx={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, py: 0.75 }}>{h}</TableCell>
                                                ))}
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {[...consumerMessages].reverse().slice(msgPage * MSG_PER_PAGE, msgPage * MSG_PER_PAGE + MSG_PER_PAGE).map((m, idx) => (
                                                <React.Fragment key={`${m.offset}-${idx}`}>
                                                    <TableRow hover sx={{ cursor: 'pointer' }} onClick={() => setExpandedMsg(expandedMsg === idx ? null : idx)}>
                                                        <TableCell sx={{ fontSize: '0.75rem', fontFamily: 'monospace', py: 0.75, color: '#6366F1', fontWeight: 700 }}>{m.offset}</TableCell>
                                                        <TableCell sx={{ fontSize: '0.75rem', py: 0.75 }}>{m.partition}</TableCell>
                                                        <TableCell sx={{ fontSize: '0.72rem', py: 0.75, color: 'text.secondary', whiteSpace: 'nowrap' }}>{new Date(m.timestamp_ms).toLocaleTimeString()}</TableCell>
                                                        <TableCell sx={{ fontSize: '0.72rem', py: 0.75, fontFamily: 'monospace', color: 'text.secondary' }}>{m.key ?? <em style={{ opacity: 0.4 }}>null</em>}</TableCell>
                                                        <TableCell sx={{ fontSize: '0.72rem', py: 0.75, maxWidth: 260, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontFamily: 'monospace' }}>
                                                            {(m.value ?? '').slice(0, 80)}{(m.value?.length ?? 0) > 80 ? '…' : ''}
                                                        </TableCell>
                                                    </TableRow>
                                                    {expandedMsg === idx && (
                                                        <TableRow>
                                                            <TableCell colSpan={5} sx={{ py: 1.5, bgcolor: alpha('#6366F1', 0.03) }}>
                                                                <Box component="pre" sx={{ m: 0, fontSize: '0.75rem', fontFamily: 'monospace', whiteSpace: 'pre-wrap', wordBreak: 'break-all', color: 'text.primary', maxHeight: 200, overflow: 'auto' }}>
                                                                    {(() => { try { return JSON.stringify(JSON.parse(m.value ?? ''), null, 2); } catch { return m.value ?? '(null)'; } })()}
                                                                </Box>
                                                                {m.headers.length > 0 && (
                                                                    <Box sx={{ mt: 1 }}>
                                                                        <Typography variant="caption" fontWeight={700} color="text.secondary">Headers:</Typography>
                                                                        {m.headers.map(([k, v], hi) => (
                                                                            <Typography key={hi} variant="caption" sx={{ display: 'block', fontFamily: 'monospace', color: '#8B5CF6' }}>{k}: {v}</Typography>
                                                                        ))}
                                                                    </Box>
                                                                )}
                                                            </TableCell>
                                                        </TableRow>
                                                    )}
                                                </React.Fragment>
                                            ))}
                                            {consumerMessages.length === 0 && (
                                                <TableRow>
                                                    <TableCell colSpan={5} sx={{ textAlign: 'center', py: 3, color: 'text.disabled' }}>
                                                        {isConsuming ? 'Waiting for messages…' : 'Stream stopped.'}
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>
                                    <div ref={messagesEndRef} />
                                </Box>
                                <TablePagination
                                    component="div"
                                    count={consumerMessages.length}
                                    page={msgPage}
                                    onPageChange={(_, p) => { setMsgPage(p); setExpandedMsg(null); }}
                                    rowsPerPage={MSG_PER_PAGE}
                                    rowsPerPageOptions={[]}
                                    sx={{ borderTop: '1px solid', borderColor: 'divider' }}
                                />
                            </Box>
                        </CardContent>
                    </Card>
                )}
            </Stack>
        </Box>
    );
};

export default ConsumerView;
