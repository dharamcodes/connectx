import React from 'react';
import {
    Card, CardContent, Stack, Typography, FormControl, InputLabel,
    Select, MenuItem, TextField, Button, Chip, Box, alpha, SelectChangeEvent, useTheme
} from '@mui/material';
import { PlayArrowRounded as PlayIcon, StopRounded as StopIcon } from '@mui/icons-material';
import { ConsumerGroup } from '../types';

interface ConsumerFormProps {
    isConsuming: boolean;
    onStart: () => void;
    onStop: () => void;
    topics: { name: string; partitions: number }[];
    groups: ConsumerGroup[];
    dlgTopic: string;
    onTopicChange: (val: string) => void;
    dlgPartition: string;
    onPartitionChange: (val: string) => void;
    dlgOffset: string;
    onOffsetChange: (val: string) => void;
    dlgCustomOffset: string;
    onCustomOffsetChange: (val: string) => void;
    dlgGroup: string;
    onGroupChange: (val: string) => void;
    dlgCustomGroup: string;
    onCustomGroupChange: (val: string) => void;
}

export const ConsumerForm: React.FC<ConsumerFormProps> = ({
    isConsuming,
    onStart,
    onStop,
    topics,
    groups,
    dlgTopic,
    onTopicChange,
    dlgPartition,
    onPartitionChange,
    dlgOffset,
    onOffsetChange,
    dlgCustomOffset,
    onCustomOffsetChange,
    dlgGroup,
    onGroupChange,
    dlgCustomGroup,
    onCustomGroupChange
}) => {
    const theme = useTheme();
    const partitionCount = topics.find(t => t.name === dlgTopic)?.partitions ?? 1;
    const stateColors: Record<string, string> = {
        Stable: theme.palette.success.main,
        CompletingRebalance: theme.palette.warning.main,
        PreparingRebalance: theme.palette.warning.main,
        Dead: theme.palette.error.main,
        Empty: theme.palette.text.secondary,
    };

    return (
        <Card>
            <CardContent>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                    <PlayIcon sx={{ fontSize: 20, color: 'success.main' }} />
                    <Typography variant="subtitle2" fontWeight={800} sx={{ color: 'success.main', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        {isConsuming ? 'Streaming Active' : 'Start Consumer'}
                    </Typography>
                </Stack>
                <Stack spacing={2.5}>
                    <FormControl fullWidth disabled={isConsuming}>
                        <InputLabel sx={{ bgcolor: 'background.paper', px: 1 }}>Consumer Group (optional)</InputLabel>
                        <Select
                            value={dlgGroup}
                            label="Consumer Group (optional)"
                            onChange={(e: SelectChangeEvent) => onGroupChange(e.target.value)}
                            sx={{ minHeight: 52 }}
                        >
                            <MenuItem value=""><em style={{ opacity: 0.5 }}>— No group —</em></MenuItem>
                            <MenuItem value="custom" sx={{ color: 'primary.main', fontWeight: 700 }}>+ Enter Custom Name...</MenuItem>
                            {groups.map(g => (
                                <MenuItem key={g.id} value={g.id}>
                                    <Stack direction="row" alignItems="center" spacing={1}>
                                        <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: stateColors[g.state] || 'text.secondary', flexShrink: 0 }} />
                                        <Typography variant="body2" sx={{ fontSize: '0.82rem', fontFamily: 'monospace' }}>{g.id}</Typography>
                                        <Chip label={g.state} size="small" sx={{ height: 18, fontSize: '0.65rem', fontWeight: 700, ml: 'auto', color: stateColors[g.state] || theme.palette.text.secondary, bgcolor: alpha(stateColors[g.state] || theme.palette.text.secondary, 0.1) }} />
                                    </Stack>
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                    {dlgGroup === 'custom' && (
                        <TextField label="Group Name" fullWidth value={dlgCustomGroup} onChange={e => onCustomGroupChange(e.target.value)} placeholder="e.g. debug-group-1" disabled={isConsuming} sx={{ '& .MuiInputBase-root': { minHeight: 48 } }} />
                    )}
                    <FormControl fullWidth disabled={isConsuming}>
                        <InputLabel sx={{ bgcolor: 'background.paper', px: 1 }}>Topic *</InputLabel>
                        <Select value={dlgTopic} label="Topic *" onChange={(e: SelectChangeEvent) => onTopicChange(e.target.value)} sx={{ minHeight: 52 }}>
                            {topics.map(t => <MenuItem key={t.name} value={t.name}>{t.name}</MenuItem>)}
                        </Select>
                    </FormControl>
                    <FormControl fullWidth disabled={isConsuming}>
                        <InputLabel sx={{ bgcolor: 'background.paper', px: 1 }}>Partition</InputLabel>
                        <Select value={dlgPartition} label="Partition" onChange={(e: SelectChangeEvent) => onPartitionChange(e.target.value)} sx={{ minHeight: 52 }}>
                            {Array.from({ length: partitionCount }, (_, i) => <MenuItem key={i} value={String(i)}>{i}</MenuItem>)}
                        </Select>
                    </FormControl>
                    <FormControl fullWidth disabled={isConsuming}>
                        <InputLabel sx={{ bgcolor: 'background.paper', px: 1 }}>Start Offset</InputLabel>
                        <Select value={dlgOffset} label="Start Offset" onChange={(e: SelectChangeEvent) => onOffsetChange(e.target.value)} sx={{ minHeight: 52 }}>
                            <MenuItem value="latest">Latest Messages</MenuItem>
                            <MenuItem value="earliest">Earliest (Beginning)</MenuItem>
                            <MenuItem value="custom">Specific Offset...</MenuItem>
                        </Select>
                    </FormControl>
                    {dlgOffset === 'custom' && (
                        <TextField label="Offset Number" fullWidth value={dlgCustomOffset} onChange={e => onCustomOffsetChange(e.target.value)} placeholder="e.g. 1500" disabled={isConsuming} sx={{ '& .MuiInputBase-root': { minHeight: 48 } }} />
                    )}

                    {!isConsuming ? (
                        <Button
                            variant="contained"
                            fullWidth
                            color="success"
                            startIcon={<PlayIcon />}
                            onClick={onStart}
                            disabled={!dlgTopic}
                            sx={{ fontWeight: 800, mt: 1, height: 52 }}
                        >
                            Open Stream
                        </Button>
                    ) : (
                        <Button
                            variant="contained"
                            color="error"
                            fullWidth
                            startIcon={<StopIcon />}
                            onClick={onStop}
                            sx={{ fontWeight: 800, mt: 1, height: 52 }}
                        >
                            Stop Consumer
                        </Button>
                    )}
                </Stack>
            </CardContent>
        </Card>
    );
};
