import React from 'react';
import {
    Card, CardContent, Stack, Typography, FormControl, InputLabel,
    Select, MenuItem, SelectChangeEvent
} from '@mui/material';
import { Place as PlaceIcon, Settings as SettingsIcon } from '@mui/icons-material';
import { Topic, COMPRESSIONS } from '../types';

interface ProduceHeaderProps {
    topic: string;
    onTopicChange: (val: string) => void;
    partition: string;
    onPartitionChange: (val: string) => void;
    compression: string;
    onCompressionChange: (val: string) => void;
    topics: Topic[];
}

export const ProduceHeader: React.FC<ProduceHeaderProps> = ({
    topic,
    onTopicChange,
    partition,
    onPartitionChange,
    compression,
    onCompressionChange,
    topics
}) => {
    const partitionCount = topics.find(t => t.name === topic)?.partitions ?? 0;

    return (
        <>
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
                            <Select
                                value={topic}
                                label="Topic *"
                                onChange={(e: SelectChangeEvent) => {
                                    onTopicChange(e.target.value);
                                    onPartitionChange('auto');
                                }}
                            >
                                {topics.map(t => <MenuItem key={t.name} value={t.name}>{t.name}</MenuItem>)}
                            </Select>
                        </FormControl>
                        <FormControl sx={{ minWidth: 120 }} size="small">
                            <InputLabel>Partition</InputLabel>
                            <Select
                                value={partition}
                                label="Partition"
                                onChange={(e: SelectChangeEvent) => onPartitionChange(e.target.value)}
                            >
                                <MenuItem value="auto">Auto</MenuItem>
                                {[...Array(partitionCount)].map((_, i) => (
                                    <MenuItem key={i} value={String(i)}>{i}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Stack>
                </CardContent>
            </Card>

            <Card>
                <CardContent>
                    <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
                        <SettingsIcon sx={{ fontSize: 16, color: 'info.main' }} />
                        <Typography variant="caption" sx={{ fontWeight: 700, textTransform: 'uppercase', color: 'info.main', letterSpacing: '0.05em' }}>
                            Settings
                        </Typography>
                    </Stack>
                    <FormControl fullWidth size="small">
                        <InputLabel>Compression</InputLabel>
                        <Select
                            value={compression}
                            label="Compression"
                            onChange={(e: SelectChangeEvent) => onCompressionChange(e.target.value)}
                        >
                            {COMPRESSIONS.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                        </Select>
                    </FormControl>
                </CardContent>
            </Card>
        </>
    );
};
