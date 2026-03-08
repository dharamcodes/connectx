import React from 'react';
import {
    Card, CardContent, Stack, Typography, FormControl, InputLabel,
    Select, MenuItem, SelectChangeEvent, Chip, Box, alpha
} from '@mui/material';
import { PlaceRounded as PlaceIcon, CompressRounded as CompressionIcon } from '@mui/icons-material';
import { Topic, COMPRESSIONS } from '../types';

interface ProduceHeaderProps {
    topic: string;
    onTopicChange: (val: string) => void;
    partition: string;
    onPartitionChange: (val: string) => void;
    compression: string;
    onCompressionChange: (val: string) => void;
    topics: Topic[];
    disabled?: boolean;
}

export const ProduceHeader: React.FC<ProduceHeaderProps> = ({
    topic,
    onTopicChange,
    partition,
    onPartitionChange,
    compression,
    onCompressionChange,
    topics,
    disabled
}) => {
    const partitionCount = topics.find(t => t.name === topic)?.partitions ?? 0;

    return (
        <>
            <Card>
                <CardContent>
                    <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
                        <PlaceIcon sx={{ fontSize: 16, color: 'primary.main' }} />
                        <Typography variant="caption" sx={{ fontWeight: 700, textTransform: 'uppercase', color: 'primary.main', letterSpacing: '0.05em' }}>
                            DESTINATION
                        </Typography>
                    </Stack>
                    <Stack direction="row" spacing={1.5}>
                        <FormControl fullWidth>
                            <InputLabel sx={{ bgcolor: 'background.paper', px: 1 }}>TOPIC *</InputLabel>
                            <Select
                                value={topic}
                                label="TOPIC *"
                                onChange={(e: SelectChangeEvent) => {
                                    onTopicChange(e.target.value);
                                    onPartitionChange('auto');
                                }}
                                disabled={disabled}
                                sx={{ minHeight: 52 }}
                            >
                                {topics.map(t => <MenuItem key={t.name} value={t.name} disabled={disabled}>{t.name}</MenuItem>)}
                            </Select>
                        </FormControl>
                        <FormControl sx={{ minWidth: 120 }}>
                            <InputLabel sx={{ bgcolor: 'background.paper', px: 1 }}>PARTITION</InputLabel>
                            <Select
                                value={partition}
                                label="PARTITION"
                                onChange={(e: SelectChangeEvent) => onPartitionChange(e.target.value)}
                                disabled={disabled}
                                sx={{ minHeight: 52 }}
                            >
                                <MenuItem value="auto" disabled={disabled}>AUTO</MenuItem>
                                {[...Array(partitionCount)].map((_, i) => (
                                    <MenuItem key={i} value={String(i)} disabled={disabled}>{i}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Stack>
                </CardContent>
            </Card>

            <Card>
                <CardContent>
                    <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
                        <CompressionIcon sx={{ fontSize: 16, color: 'info.main' }} />
                        <Typography variant="caption" sx={{ fontWeight: 700, textTransform: 'uppercase', color: 'info.main', letterSpacing: '0.05em' }}>
                            COMPRESSION
                        </Typography>
                    </Stack>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                        {COMPRESSIONS.map((c) => (
                            <Chip
                                key={c}
                                label={c}
                                onClick={() => !disabled && onCompressionChange(c)}
                                disabled={disabled}
                                variant={compression === c ? 'filled' : 'outlined'}
                                sx={{
                                    height: 36,
                                    fontWeight: 600,
                                    fontSize: '0.8rem',
                                    bgcolor: compression === c ? alpha('#0EA5E9', 0.2) : 'transparent',
                                    borderColor: compression === c ? '#0EA5E9' : 'divider',
                                    color: compression === c ? '#0EA5E9' : 'text.secondary',
                                    '&:hover': {
                                        bgcolor: compression === c ? alpha('#0EA5E9', 0.3) : alpha('#0EA5E9', 0.05),
                                    }
                                }}
                            />
                        ))}
                    </Box>
                </CardContent>
            </Card>
        </>
    );
};
