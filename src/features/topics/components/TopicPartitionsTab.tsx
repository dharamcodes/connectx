import React from 'react';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Chip, Box } from '@mui/material';
import { Topic } from '../types';

interface TopicPartitionsTabProps {
    topic: Topic;
}

export const TopicPartitionsTab: React.FC<TopicPartitionsTabProps> = ({ topic }) => {
    return (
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
                    {topic.partitions_list?.map((p: any) => (
                        <TableRow key={p.id}>
                            <TableCell sx={{ fontWeight: 700 }}>{p.id}</TableCell>
                            <TableCell><Chip label={`Broker ${p.leader}`} size="small" variant="outlined" color="primary" sx={{ fontWeight: 700 }} /></TableCell>
                            <TableCell>{p.replicas.join(', ')}</TableCell>
                            <TableCell>
                                <Box sx={{ display: 'flex', gap: 0.5 }}>
                                    {p.isr.map((id: number) => (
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
    );
};
