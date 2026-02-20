import React, { useState, useEffect, useCallback } from 'react';
import {
    Box, Card, CardContent, Typography, Stack, Button, IconButton,
    MenuItem, Select, FormControl, InputLabel, TextField, Chip,
    Tooltip, Alert, CircularProgress, Tab, Tabs,
    Table, TableBody, TableCell, TableHead, TableRow, TablePagination,
    Dialog, DialogTitle, DialogContent, DialogActions,
    alpha, SelectChangeEvent,
} from '@mui/material';
import {
    Send as SendIcon,
    Add as AddIcon,
    Delete as DeleteIcon,
    Replay as ReplayIcon,
    CheckCircle as SuccessIcon,
    Error as ErrorIcon,
    Clear as ClearIcon,
    Code as JsonIcon,
    TextFields as StringIcon,
    Memory as BinaryIcon,
    Visibility as ViewIcon,
    Place as PlaceIcon,
    DataObject as DataObjectIcon,
    List as ListIcon,
    BarChart as BarChartIcon,
} from '@mui/icons-material';
import { invoke } from '@tauri-apps/api/core';
import { useKafka } from '../../store/KafkaContext';

interface Topic { name: string; partitions: number; }
interface TopicStat { name: string; partitions: number; total_messages: number; consumer_groups: number; }
interface Header { key: string; value: string; }
interface HistoryEntry {
    id: string;
    ts: number;
    topic: string;
    partition: number;
    key: string;
    value: string;
    format: string;
    headers: Header[];
    status: 'ok' | 'error';
    offset?: number;
    error?: string;
}

const FORMATS = ['String', 'JSON', 'Binary (Base64)'];
const COMPRESSIONS = ['none', 'gzip', 'snappy', 'lz4', 'zstd'];
const HISTORY_KEY = 'connectx_producer_history';
const MAX_HISTORY = 100;

function loadHistory(): HistoryEntry[] {
    try { return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]'); } catch { return []; }
}
function saveHistory(h: HistoryEntry[]) {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(h.slice(0, MAX_HISTORY)));
}

function tryFormatJson(val: string): string {
    try { return JSON.stringify(JSON.parse(val), null, 2); } catch { return val; }
}

const ProducerView: React.FC = () => {
    const { activeCluster } = useKafka();
    const [topics, setTopics] = useState<Topic[]>([]);
    const [topic, setTopic] = useState('');
    const [partition, setPartition] = useState<string>('auto');
    const [format, setFormat] = useState(0); // tab index
    const [msgKey, setMsgKey] = useState('');
    const [msgValue, setMsgValue] = useState('');
    const [headers, setHeaders] = useState<Header[]>([]);
    const [compression, setCompression] = useState('none');
    const [sending, setSending] = useState(false);
    const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
    const [history, setHistory] = useState<HistoryEntry[]>(loadHistory);
    const [histPage, setHistPage] = useState(0);
    const HIST_PER_PAGE = 10;

    // Topic stats
    const [topicStats, setTopicStats] = useState<TopicStat[]>([]);
    const [statsLoading, setStatsLoading] = useState(false);
    const [statsPage, setStatsPage] = useState(0);
    const STATS_PER_PAGE = 5;

    // Load topics
    useEffect(() => {
        if (!activeCluster) return;
        invoke<Topic[]>('get_topics', { id: activeCluster.id })
            .then(t => setTopics(t.filter(x => !x.name.startsWith('_'))))
            .catch(console.error);
    }, [activeCluster]);

    // Load topic stats from real watermark data
    const refreshTopicStats = useCallback(() => {
        if (!activeCluster) { setTopicStats([]); return; }
        setStatsLoading(true);
        invoke<TopicStat[]>('get_topic_stats', { clusterId: activeCluster.id })
            .then(stats => setTopicStats(stats.filter(t => !t.name.startsWith('_'))))
            .catch(console.error)
            .finally(() => setStatsLoading(false));
    }, [activeCluster]);

    useEffect(() => {
        refreshTopicStats();
    }, [refreshTopicStats]);

    const partitionCount = topics.find(t => t.name === topic)?.partitions ?? 0;

    const handleSend = async () => {
        if (!activeCluster || !topic || !msgValue.trim()) return;

        setSending(true);
        setFeedback(null);
        const partArg = partition === 'auto' ? null : parseInt(partition, 10);

        try {
            const result: any = await invoke('produce_message', {
                clusterId: activeCluster.id,
                topic,
                partition: partArg,
                key: msgKey || null,
                value: msgValue,
                headers,
                compression,
            });

            const entry: HistoryEntry = {
                id: crypto.randomUUID(),
                ts: Date.now(),
                topic,
                partition: result.partition,
                key: msgKey,
                value: msgValue,
                format: FORMATS[format],
                headers: [...headers],
                status: 'ok',
                offset: result.offset,
            };
            const newHistory = [entry, ...history];
            setHistory(newHistory);
            saveHistory(newHistory);
            setHistPage(0); // jump to first page on new message
            setFeedback({ type: 'success', text: `✅ Delivered → partition ${result.partition}, offset ${result.offset}` });
        } catch (e: any) {
            const entry: HistoryEntry = {
                id: crypto.randomUUID(),
                ts: Date.now(),
                topic,
                partition: partArg ?? 0,
                key: msgKey,
                value: msgValue,
                format: FORMATS[format],
                headers: [...headers],
                status: 'error',
                error: String(e),
            };
            const newHistory = [entry, ...history];
            setHistory(newHistory);
            saveHistory(newHistory);
            setFeedback({ type: 'error', text: `❌ ${String(e)}` });
        } finally {
            setSending(false);
        }
    };

    const reproduce = (e: HistoryEntry) => {
        const fi = FORMATS.indexOf(e.format);
        setTopic(e.topic);
        setPartition(String(e.partition));
        setFormat(fi >= 0 ? fi : 0);
        setMsgKey(e.key);
        setMsgValue(e.value);
        setHeaders(e.headers);
        setFeedback(null);
    };

    const clearHistory = () => { setHistory([]); localStorage.removeItem(HISTORY_KEY); };
    const deleteEntry = (id: string) => {
        const updated = history.filter(e => e.id !== id);
        setHistory(updated);
        saveHistory(updated);
        if (histPage > 0 && histPage >= Math.ceil(updated.length / HIST_PER_PAGE)) setHistPage(p => p - 1);
    };

    const [viewEntry, setViewEntry] = useState<HistoryEntry | null>(null);

    const addHeader = () => setHeaders(h => [...h, { key: '', value: '' }]);
    const removeHeader = (i: number) => setHeaders(h => h.filter((_, idx) => idx !== i));
    const updateHeader = (i: number, field: 'key' | 'value', val: string) =>
        setHeaders(h => h.map((hdr, idx) => idx === i ? { ...hdr, [field]: val } : hdr));

    if (!activeCluster) {
        return (
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 2 }}>
                <Box sx={{ fontSize: 48 }}>🔌</Box>
                <Typography variant="h6" fontWeight={700} sx={{ color: 'primary.main' }}>
                    No Cluster Connected
                </Typography>
                <Typography color="text.secondary">Connect to a cluster from the Monitor tab first.</Typography>
            </Box>
        );
    }

    return (
        <>
            {/* ─── View Message Dialog ───────────────────── */}
            <Dialog open={!!viewEntry} onClose={() => setViewEntry(null)} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ fontWeight: 800, pb: 1 }}>
                    <Stack direction="row" spacing={1} alignItems="center">
                        <span>Message Details</span>
                        {viewEntry && (
                            <Chip
                                label={viewEntry.status === 'ok' ? `✅ offset ${viewEntry.offset}` : '❌ failed'}
                                size="small"
                                sx={{ fontSize: '0.65rem', bgcolor: viewEntry.status === 'ok' ? alpha('#10B981', 0.12) : alpha('#EF4444', 0.12), color: viewEntry.status === 'ok' ? '#10B981' : '#EF4444' }}
                            />
                        )}
                    </Stack>
                </DialogTitle>
                {viewEntry && (
                    <DialogContent dividers>
                        <Stack spacing={1.5}>
                            {/* Meta row */}
                            <Stack direction="row" spacing={1} flexWrap="wrap">
                                <Chip label={`Topic: ${viewEntry.topic}`} size="small" sx={{ bgcolor: alpha('#6366F1', 0.1), color: '#818CF8', fontSize: '0.72rem' }} />
                                <Chip label={`Partition: ${viewEntry.partition}`} size="small" sx={{ fontSize: '0.72rem' }} />
                                <Chip label={`Format: ${viewEntry.format}`} size="small" sx={{ fontSize: '0.72rem' }} />
                                <Chip label={new Date(viewEntry.ts).toLocaleString()} size="small" sx={{ fontSize: '0.65rem', color: 'text.secondary' }} />
                            </Stack>

                            {/* Key */}
                            <Box>
                                <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>Key</Typography>
                                <Box component="pre" sx={{ m: 0, mt: 0.5, p: 1, bgcolor: alpha('#6366F1', 0.04), borderRadius: 1, fontSize: '0.8rem', fontFamily: 'monospace', whiteSpace: 'pre-wrap', wordBreak: 'break-all', border: '1px solid', borderColor: 'divider', minHeight: 32 }}>
                                    {viewEntry.key || <em style={{ opacity: 0.4 }}>null</em>}
                                </Box>
                            </Box>

                            {/* Value */}
                            <Box>
                                <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>Value</Typography>
                                <Box component="pre" sx={{ m: 0, mt: 0.5, p: 1, bgcolor: alpha('#10B981', 0.04), borderRadius: 1, fontSize: '0.8rem', fontFamily: 'monospace', whiteSpace: 'pre-wrap', wordBreak: 'break-all', border: '1px solid', borderColor: 'divider', maxHeight: 260, overflow: 'auto' }}>
                                    {(() => { try { return JSON.stringify(JSON.parse(viewEntry.value), null, 2); } catch { return viewEntry.value; } })()}
                                </Box>
                            </Box>

                            {/* Headers */}
                            {viewEntry.headers.length > 0 && (
                                <Box>
                                    <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>Headers</Typography>
                                    <Stack spacing={0.5} sx={{ mt: 0.5 }}>
                                        {viewEntry.headers.map((h, i) => (
                                            <Stack key={i} direction="row" spacing={1}>
                                                <Typography variant="caption" sx={{ fontFamily: 'monospace', color: '#8B5CF6', fontWeight: 700, minWidth: 80 }}>{h.key}</Typography>
                                                <Typography variant="caption" sx={{ fontFamily: 'monospace', color: 'text.secondary' }}>{h.value}</Typography>
                                            </Stack>
                                        ))}
                                    </Stack>
                                </Box>
                            )}

                            {/* Error detail */}
                            {viewEntry.status === 'error' && viewEntry.error && (
                                <Alert severity="error" sx={{ fontSize: '0.75rem' }}>{viewEntry.error}</Alert>
                            )}
                        </Stack>
                    </DialogContent>
                )}
                <DialogActions>
                    {viewEntry && (
                        <Button size="small" startIcon={<ReplayIcon />} onClick={() => { reproduce(viewEntry); setViewEntry(null); }}>
                            Reproduce
                        </Button>
                    )}
                    <Button onClick={() => setViewEntry(null)}>Close</Button>
                </DialogActions>
            </Dialog>

            {/* ─── Main Layout ───────────────────────────── */}
            <Box sx={{ height: '100%', overflow: 'hidden', p: { xs: 1.5, sm: 2, md: 2.5 }, display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: { xs: 2, md: 2.5 } }}>

                {/* Left Column (Input Form) — 30% */}
                <Stack spacing={2} sx={{ flex: { md: '0 0 30%' }, minWidth: 0, overflow: 'auto' }}>

                    {/* Topic + Partition */}
                    <Card>
                        <CardContent>
                            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
                                <PlaceIcon sx={{ fontSize: 16, color: 'primary.main' }} />
                                <Typography variant="caption" sx={{ fontWeight: 700, textTransform: 'uppercase', color: 'primary.main', letterSpacing: '0.05em' }}>
                                    Destination
                                </Typography>
                            </Stack>
                            <Stack direction="row" spacing={1.5}>
                                <FormControl fullWidth size="small">
                                    <InputLabel>Topic *</InputLabel>
                                    <Select value={topic} label="Topic *" onChange={(e: SelectChangeEvent) => { setTopic(e.target.value); setPartition('auto'); }}>
                                        {topics.map(t => <MenuItem key={t.name} value={t.name}>{t.name}</MenuItem>)}
                                    </Select>
                                </FormControl>
                                <FormControl size="small" sx={{ minWidth: 100 }}>
                                    <InputLabel>Partition</InputLabel>
                                    <Select value={partition} label="Partition" onChange={(e: SelectChangeEvent) => setPartition(e.target.value)}>
                                        <MenuItem value="auto">Auto</MenuItem>
                                        {Array.from({ length: partitionCount }, (_, i) => (
                                            <MenuItem key={i} value={String(i)}>{i}</MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Stack>
                        </CardContent>
                    </Card>

                    {/* Format */}
                    <Card>
                        <CardContent sx={{ pb: '8px !important' }}>
                            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
                                <DataObjectIcon sx={{ fontSize: 16, color: '#818CF8' }} />
                                <Typography variant="caption" sx={{ fontWeight: 700, textTransform: 'uppercase', color: '#818CF8', letterSpacing: '0.05em' }}>
                                    Format
                                </Typography>
                            </Stack>
                            <Tabs value={format} onChange={(_, v) => setFormat(v)} sx={{ minHeight: 36, mt: 0.5, '& .MuiTab-root': { minHeight: 36, fontSize: '0.75rem', fontWeight: 700 } }}>
                                <Tab icon={<StringIcon sx={{ fontSize: 14 }} />} iconPosition="start" label="String" />
                                <Tab icon={<JsonIcon sx={{ fontSize: 14 }} />} iconPosition="start" label="JSON" />
                                <Tab icon={<BinaryIcon sx={{ fontSize: 14 }} />} iconPosition="start" label="Binary" />
                            </Tabs>
                        </CardContent>
                    </Card>

                    {/* Key */}
                    <TextField
                        label="Message Key (optional)"
                        value={msgKey}
                        onChange={e => setMsgKey(e.target.value)}
                        size="small"
                        fullWidth
                        placeholder="e.g. user-123"
                    />

                    {/* Value — JSON editor with line numbers */}
                    <Card>
                        <CardContent>
                            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.75 }}>
                                <Stack direction="row" spacing={1} alignItems="center">
                                    <JsonIcon sx={{ fontSize: 16, color: '#34D399' }} />
                                    <Typography variant="caption" sx={{ fontWeight: 700, textTransform: 'uppercase', color: '#34D399', letterSpacing: '0.05em' }}>
                                        Value *
                                    </Typography>
                                </Stack>
                                {format === 1 && (
                                    <Tooltip title="Format JSON">
                                        <Button size="small" sx={{ fontSize: '0.65rem', py: 0, px: 1 }} onClick={() => setMsgValue(tryFormatJson(msgValue))}>
                                            Format
                                        </Button>
                                    </Tooltip>
                                )}
                            </Stack>
                            <Box
                                sx={{
                                    display: 'flex',
                                    border: '1px solid',
                                    borderColor: 'divider',
                                    borderRadius: 1,
                                    overflow: 'hidden',
                                    '&:focus-within': { borderColor: 'primary.main' },
                                    transition: 'border-color 0.15s',
                                }}
                            >
                                {/* Line number gutter */}
                                <Box
                                    ref={(el: HTMLDivElement | null) => { if (el) el.dataset.gutterEl = 'true'; }}
                                    className="line-gutter"
                                    sx={{
                                        minWidth: 38,
                                        py: '8px',
                                        px: 1,
                                        bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(148,163,184,0.04)' : 'rgba(148,163,184,0.06)',
                                        borderRight: '1px solid',
                                        borderColor: 'divider',
                                        overflow: 'hidden',
                                        fontFamily: 'monospace',
                                        fontSize: '0.78rem',
                                        lineHeight: '1.5',
                                        color: 'text.disabled',
                                        textAlign: 'right',
                                        userSelect: 'none',
                                        whiteSpace: 'pre',
                                    }}
                                >
                                    {(msgValue || ' ').split('\n').map((_, i) => `${i + 1}\n`).join('')}
                                </Box>
                                {/* Textarea */}
                                <Box
                                    component="textarea"
                                    value={msgValue}
                                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setMsgValue(e.target.value)}
                                    onBlur={() => { if (format === 1) setMsgValue(tryFormatJson(msgValue)); }}
                                    onScroll={(e: React.UIEvent<HTMLTextAreaElement>) => {
                                        const gutter = (e.currentTarget.parentElement?.querySelector('.line-gutter') as HTMLElement);
                                        if (gutter) gutter.scrollTop = e.currentTarget.scrollTop;
                                    }}
                                    placeholder={format === 1 ? '{\n  "key": "value"\n}' : format === 2 ? 'Base64 encoded bytes...' : 'Your message here...'}
                                    spellCheck={false}
                                    sx={{
                                        flex: 1,
                                        minHeight: 280,
                                        resize: 'vertical',
                                        border: 'none',
                                        outline: 'none',
                                        py: '8px',
                                        px: 1.5,
                                        fontFamily: 'monospace',
                                        fontSize: '0.78rem',
                                        lineHeight: '1.5',
                                        color: 'text.primary',
                                        bgcolor: 'transparent',
                                        overflow: 'auto',
                                        '&::placeholder': { color: 'text.disabled' },
                                    }}
                                />
                            </Box>
                        </CardContent>
                    </Card>

                    {/* Headers */}
                    <Card>
                        <CardContent>
                            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                                <Stack direction="row" spacing={1} alignItems="center">
                                    <ListIcon sx={{ fontSize: 16, color: '#F472B6' }} />
                                    <Typography variant="caption" sx={{ fontWeight: 700, textTransform: 'uppercase', color: '#F472B6', letterSpacing: '0.05em' }}>
                                        Headers ({headers.length})
                                    </Typography>
                                </Stack>
                                <Button size="small" startIcon={<AddIcon />} onClick={addHeader} sx={{ fontSize: '0.72rem' }}>Add</Button>
                            </Stack>
                            <Stack spacing={1}>
                                {headers.map((h, i) => (
                                    <Stack key={i} direction="row" spacing={1} alignItems="center">
                                        <TextField size="small" label="Key" value={h.key} onChange={e => updateHeader(i, 'key', e.target.value)} sx={{ flex: 1 }} />
                                        <TextField size="small" label="Value" value={h.value} onChange={e => updateHeader(i, 'value', e.target.value)} sx={{ flex: 1 }} />
                                        <IconButton size="small" onClick={() => removeHeader(i)} color="error"><DeleteIcon sx={{ fontSize: 16 }} /></IconButton>
                                    </Stack>
                                ))}
                                {headers.length === 0 && <Typography variant="caption" color="text.disabled">No headers — Kafka messages are sent without extra metadata.</Typography>}
                            </Stack>
                        </CardContent>
                    </Card>

                    {/* Compression + Send */}
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ sm: 'center' }}>
                        <FormControl size="small" sx={{ minWidth: 130 }}>
                            <InputLabel>Compression</InputLabel>
                            <Select value={compression} label="Compression" onChange={(e: SelectChangeEvent) => setCompression(e.target.value)}>
                                {COMPRESSIONS.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                            </Select>
                        </FormControl>
                        <Button
                            variant="contained"
                            fullWidth
                            size="large"
                            startIcon={sending ? <CircularProgress size={16} color="inherit" /> : <SendIcon />}
                            onClick={handleSend}
                            disabled={sending || !topic || !msgValue.trim()}
                            sx={{
                                fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em',
                                py: 1.2,
                            }}
                        >
                            {sending ? 'Sending…' : 'Send Message'}
                        </Button>
                    </Stack>

                    {/* Feedback */}
                    {feedback && (
                        <Alert severity={feedback.type === 'success' ? 'success' : 'error'} onClose={() => setFeedback(null)}>
                            {feedback.text}
                        </Alert>
                    )}
                </Stack>

                {/* Right Column (Overview & History) — 70% */}
                <Stack spacing={2} sx={{ flex: { md: '0 0 70%' }, minWidth: 0, height: '100%', overflow: 'hidden' }}>
                    {/* History Card */}
                    <Card sx={{ flex: '0 0 calc(50% - 8px)', display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
                        <CardContent sx={{ p: 2, flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', '&:last-child': { pb: 2 } }}>
                            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                                <Typography variant="subtitle2" fontWeight={700} sx={{ color: '#FBBF24' }}>
                                    📜 Message History ({history.length})
                                </Typography>
                                {history.length > 0 && (
                                    <Tooltip title="Clear history">
                                        <IconButton size="small" onClick={clearHistory} sx={{ color: 'text.disabled' }}>
                                            <ClearIcon sx={{ fontSize: 16 }} />
                                        </IconButton>
                                    </Tooltip>
                                )}
                            </Stack>

                            {history.length === 0 ? (
                                <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Typography variant="body2" color="text.disabled">No messages sent yet. Send your first message!</Typography>
                                </Box>
                            ) : (
                                <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                                    <Box sx={{ flex: 1, overflow: 'auto' }}>
                                        <Table size="small" stickyHeader>
                                            <TableHead>
                                                <TableRow>
                                                    <TableCell sx={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, py: 0.75 }}>Time</TableCell>
                                                    <TableCell sx={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, py: 0.75 }}>Topic</TableCell>
                                                    <TableCell sx={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, py: 0.75 }}>Key</TableCell>
                                                    <TableCell sx={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, py: 0.75 }}>Value Preview</TableCell>
                                                    <TableCell sx={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, py: 0.75, textAlign: 'center' }}>Status</TableCell>
                                                    <TableCell sx={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, py: 0.75 }} />
                                                </TableRow>
                                            </TableHead>
                                            <TableBody>
                                                {history.slice(histPage * HIST_PER_PAGE, histPage * HIST_PER_PAGE + HIST_PER_PAGE).map(entry => (
                                                    <TableRow key={entry.id} hover sx={{ cursor: 'default' }}>
                                                        <TableCell sx={{ fontSize: '0.72rem', py: 0.75, color: 'text.secondary', whiteSpace: 'nowrap' }}>
                                                            {new Date(entry.ts).toLocaleTimeString()}
                                                        </TableCell>
                                                        <TableCell sx={{ fontSize: '0.72rem', py: 0.75, maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                            <Chip label={entry.topic} size="small" sx={{ fontSize: '0.65rem', height: 18, bgcolor: alpha('#6366F1', 0.1), color: '#818CF8' }} />
                                                        </TableCell>
                                                        <TableCell sx={{ fontSize: '0.72rem', py: 0.75, color: 'text.secondary', fontFamily: 'monospace' }}>
                                                            {entry.key || <em style={{ opacity: 0.4 }}>null</em>}
                                                        </TableCell>
                                                        <TableCell sx={{ fontSize: '0.72rem', py: 0.75, maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontFamily: 'monospace' }}>
                                                            {entry.value.slice(0, 60)}{entry.value.length > 60 ? '…' : ''}
                                                        </TableCell>
                                                        <TableCell sx={{ py: 0.75, textAlign: 'center' }}>
                                                            {entry.status === 'ok'
                                                                ? <Tooltip title={`Offset ${entry.offset}`}><SuccessIcon sx={{ fontSize: 16, color: '#10B981' }} /></Tooltip>
                                                                : <Tooltip title={entry.error}><ErrorIcon sx={{ fontSize: 16, color: '#EF4444' }} /></Tooltip>
                                                            }
                                                        </TableCell>
                                                        <TableCell sx={{ py: 0.75 }}>
                                                            <Stack direction="row" spacing={0}>
                                                                <Tooltip title="View">
                                                                    <IconButton size="small" onClick={() => setViewEntry(entry)} sx={{ color: '#6366F1' }}>
                                                                        <ViewIcon sx={{ fontSize: 14 }} />
                                                                    </IconButton>
                                                                </Tooltip>
                                                                <Tooltip title="Reproduce">
                                                                    <IconButton size="small" onClick={() => reproduce(entry)}>
                                                                        <ReplayIcon sx={{ fontSize: 14 }} />
                                                                    </IconButton>
                                                                </Tooltip>
                                                                <Tooltip title="Delete">
                                                                    <IconButton size="small" color="error" onClick={() => deleteEntry(entry.id)}>
                                                                        <DeleteIcon sx={{ fontSize: 14 }} />
                                                                    </IconButton>
                                                                </Tooltip>
                                                            </Stack>
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </Box>
                                    <TablePagination
                                        component="div"
                                        count={history.length}
                                        page={histPage}
                                        onPageChange={(_, p) => setHistPage(p)}
                                        rowsPerPage={HIST_PER_PAGE}
                                        rowsPerPageOptions={[]}
                                        sx={{ borderTop: '1px solid', borderColor: 'divider', mt: 'auto', flexShrink: 0 }}
                                    />
                                </Box>
                            )}
                        </CardContent>
                    </Card>

                    {/* Topic Stats Card */}
                    <Card sx={{ flex: '0 0 calc(50% - 8px)', display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
                        <CardContent sx={{ p: 2, flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', '&:last-child': { pb: 2 } }}>
                            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                                <Stack direction="row" spacing={1} alignItems="center">
                                    <BarChartIcon sx={{ fontSize: 16, color: 'primary.main' }} />
                                    <Typography variant="subtitle2" fontWeight={700} sx={{ color: 'primary.main' }}>
                                        Topic Overview
                                    </Typography>
                                </Stack>
                                {statsLoading && <CircularProgress size={14} />}
                            </Stack>
                            <Box sx={{ flex: 1, overflow: 'auto' }}>
                                <Table size="small" stickyHeader>
                                    <TableHead>
                                        <TableRow>
                                            {['Topic', 'Partitions', 'Total Msgs', 'Groups'].map(h => (
                                                <TableCell key={h} sx={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, py: 0.5 }}>{h}</TableCell>
                                            ))}
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {topicStats.slice(statsPage * STATS_PER_PAGE, statsPage * STATS_PER_PAGE + STATS_PER_PAGE).map(t => (
                                            <TableRow key={t.name} hover>
                                                <TableCell sx={{ fontSize: '0.75rem', fontFamily: 'monospace', py: 0.6, maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                    <Chip label={t.name} size="small" sx={{ fontSize: '0.65rem', height: 18, bgcolor: alpha('#6366F1', 0.1), color: '#818CF8', maxWidth: 150 }} />
                                                </TableCell>
                                                <TableCell sx={{ fontSize: '0.75rem', py: 0.6 }}>{t.partitions}</TableCell>
                                                <TableCell sx={{ fontSize: '0.75rem', py: 0.6, color: '#34D399', fontWeight: 700 }}>{t.total_messages.toLocaleString()}</TableCell>
                                                <TableCell sx={{ py: 0.6 }}>
                                                    <Chip
                                                        label={t.consumer_groups}
                                                        size="small"
                                                        sx={{ height: 18, fontSize: '0.65rem', fontWeight: 700, bgcolor: t.consumer_groups > 0 ? alpha('#10B981', 0.12) : alpha('#6B7280', 0.1), color: t.consumer_groups > 0 ? '#10B981' : '#6B7280' }}
                                                    />
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                        {topicStats.length === 0 && !statsLoading && (
                                            <TableRow>
                                                <TableCell colSpan={4} sx={{ textAlign: 'center', py: 2.5, color: 'text.disabled', fontSize: '0.8rem' }}>No topics available</TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </Box>
                            <TablePagination
                                component="div"
                                count={topicStats.length}
                                page={statsPage}
                                onPageChange={(_, p) => setStatsPage(p)}
                                rowsPerPage={STATS_PER_PAGE}
                                rowsPerPageOptions={[]}
                                sx={{ borderTop: '1px solid', borderColor: 'divider', mt: 'auto', flexShrink: 0 }}
                            />
                        </CardContent>
                    </Card>
                </Stack>
            </Box>
        </>
    );
};

export default ProducerView;
