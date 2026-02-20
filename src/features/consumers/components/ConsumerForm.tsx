import React from 'react';
import {
    Card, CardContent, Stack, Typography, FormControl, InputLabel,
    Select, MenuItem, TextField, Button, Chip, Box, alpha, SelectChangeEvent
} from '@mui/material';
import { PlayArrow as PlayIcon, Stop as StopIcon } from '@mui/icons-material';
import { ConsumerGroup, STATE_COLORS } from '../types';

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
    const partitionCount = topics.find(t => t.name === dlgTopic)?.partitions ?? 1;

    return (
        <Card>
            <CardContent>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                    <PlayIcon sx={{ fontSize: 20, color: '#10B981' }} />
                    <Typography variant="subtitle2" fontWeight={800} sx={{ color: '#10B981', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        {isConsuming ? 'Streaming Active' : 'Start Consumer'}
                    </Typography>
                </Stack>
                <Stack spacing={2}>
                    <FormControl fullWidth size="small" disabled={isConsuming}>
                        <InputLabel>Consumer Group (optional)</InputLabel>
                        <Select
                            value={dlgGroup}
                            label="Consumer Group (optional)"
                            onChange={(e: SelectChangeEvent) => onGroupChange(e.target.value)}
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
                        <TextField label="Group Name" size="small" fullWidth value={dlgCustomGroup} onChange={e => onCustomGroupChange(e.target.value)} placeholder="e.g. debug-group-1" disabled={isConsuming} />
                    )}
                    <FormControl fullWidth size="small" disabled={isConsuming}>
                        <InputLabel>Topic *</InputLabel>
                        <Select value={dlgTopic} label="Topic *" onChange={(e: SelectChangeEvent) => onTopicChange(e.target.value)}>
                            {topics.map(t => <MenuItem key={t.name} value={t.name}>{t.name}</MenuItem>)}
                        </Select>
                    </FormControl>
                    <FormControl fullWidth size="small" disabled={isConsuming}>
                        <InputLabel>Partition</InputLabel>
                        <Select value={dlgPartition} label="Partition" onChange={(e: SelectChangeEvent) => onPartitionChange(e.target.value)}>
                            {Array.from({ length: partitionCount }, (_, i) => <MenuItem key={i} value={String(i)}>{i}</MenuItem>)}
                        </Select>
                    </FormControl>
                    <FormControl fullWidth size="small" disabled={isConsuming}>
                        <InputLabel>Start Offset</InputLabel>
                        <Select value={dlgOffset} label="Start Offset" onChange={(e: SelectChangeEvent) => onOffsetChange(e.target.value)}>
                            <MenuItem value="latest">Latest Messages</MenuItem>
                            <MenuItem value="earliest">Earliest (Beginning)</MenuItem>
                            <MenuItem value="custom">Specific Offset...</MenuItem>
                        </Select>
                    </FormControl>
                    {dlgOffset === 'custom' && (
                        <TextField label="Offset Number" size="small" fullWidth value={dlgCustomOffset} onChange={e => onCustomOffsetChange(e.target.value)} placeholder="e.g. 1500" disabled={isConsuming} />
                    )}

                    {!isConsuming ? (
                        <Button
                            variant="contained"
                            fullWidth
                            startIcon={<PlayIcon />}
                            onClick={onStart}
                            disabled={!dlgTopic}
                            sx={{ fontWeight: 800, mt: 1, height: 44, bgcolor: '#10B981', '&:hover': { bgcolor: '#059669' } }}
                        >
                            Open Stream
                        </Button>
                    ) : (
                        <Button
                            variant="contained"
                            fullWidth
                            color="error"
                            startIcon={<StopIcon />}
                            onClick={onStop}
                            sx={{ fontWeight: 800, mt: 1, height: 44 }}
                        >
                            Stop Consumer
                        </Button>
                    )}
                </Stack>
            </CardContent>
        </Card>
    );
};
