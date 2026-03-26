import React from 'react';
import {
    Card, CardContent, Stack, FormControl, InputLabel,
    Select, MenuItem, SelectChangeEvent, Chip, Box, alpha, Typography, Divider, useTheme
} from '@mui/material';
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
    topic, onTopicChange, partition, onPartitionChange, compression, onCompressionChange, topics, disabled
}) => {
    const theme = useTheme();
    const partitionCount = topics.find(t => t.name === topic)?.partitions ?? 0;

    return (
        <Card variant="outlined" sx={{ borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Stack spacing={2}>
                    {/* Topic & Partition row */}
                    <Stack direction="row" spacing={1.5}>
                        <FormControl fullWidth>
                            <InputLabel sx={{ bgcolor: 'background.paper', px: 0.5, fontSize: '0.8rem' }}>SELECT TOPIC</InputLabel>
                            <Select
                                value={topic}
                                label="SELECT TOPIC"
                                onChange={(e: SelectChangeEvent) => {
                                    onTopicChange(e.target.value);
                                    onPartitionChange('auto');
                                }}
                                disabled={disabled}
                                sx={{ borderRadius: 1.5, fontSize: '0.9rem', fontWeight: 500 }}
                            >
                                {topics.map(t => <MenuItem key={t.name} value={t.name} disabled={disabled} sx={{ fontSize: '0.9rem' }}>{t.name}</MenuItem>)}
                            </Select>
                        </FormControl>

                        <FormControl sx={{ minWidth: 130 }}>
                            <InputLabel sx={{ bgcolor: 'background.paper', px: 0.5, fontSize: '0.8rem' }}>PARTITION</InputLabel>
                            <Select
                                value={partition}
                                label="PARTITION"
                                onChange={(e: SelectChangeEvent) => onPartitionChange(e.target.value)}
                                disabled={disabled}
                                sx={{ borderRadius: 1.5, fontSize: '0.9rem', fontWeight: 500 }}
                            >
                                <MenuItem value="auto" disabled={disabled} sx={{ fontWeight: 700 }}>AUTO</MenuItem>
                                {[...Array(partitionCount)].map((_, i) => (
                                    <MenuItem key={i} value={String(i)} disabled={disabled}>{i}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Stack>

                    {/* Divider */}
                    <Divider sx={{ opacity: 0.5 }} />

                    {/* Compression row */}
                    <Box>
                        {/* <Typography variant="caption" sx={{
                            fontWeight: 800,
                            color: 'text.secondary',
                            letterSpacing: '0.06em',
                            textTransform: 'uppercase',
                            fontSize: '0.6rem',
                            display: 'block',
                            mb: 1,
                        }}>
                            Compression
                        </Typography> */}
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
                            {COMPRESSIONS.map((c) => (
                                <Chip
                                    key={c}
                                    label={c}
                                    onClick={() => !disabled && onCompressionChange(c)}
                                    disabled={disabled}
                                    sx={{
                                        height: 28,
                                        px: 0.25,
                                        fontSize: '0.65rem',
                                        fontWeight: 700,
                                        borderRadius: 1,
                                        bgcolor: compression === c ? alpha('#10B981', 0.1) : 'transparent',
                                        color: compression === c ? '#10B981' : 'text.secondary',
                                        border: '1px solid',
                                        borderColor: compression === c ? '#10B981' : alpha(theme.palette.divider, 0.6),
                                        '&:hover': {
                                            bgcolor: compression === c ? alpha('#10B981', 0.2) : 'action.hover',
                                        },
                                        transition: 'all 0.2s',
                                        cursor: 'pointer'
                                    }}
                                />
                            ))}
                        </Box>
                    </Box>
                </Stack>
            </CardContent>
        </Card>
    );
};
