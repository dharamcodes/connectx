import React from 'react';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper } from '@mui/material';
import { ConfigEntry } from '../types';

interface TopicConfigTabProps {
    configs: ConfigEntry[];
}

export const TopicConfigTab: React.FC<TopicConfigTabProps> = ({ configs }) => {
    return (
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
                    {configs.map(c => (
                        <TableRow key={c.name} sx={{ '&:hover': { bgcolor: 'action.selected' } }}>
                            <TableCell sx={{ color: 'primary.main', fontWeight: 500 }}>{c.name}</TableCell>
                            <TableCell sx={{ fontFamily: 'monospace', bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.04)' : 'rgba(0, 0, 0, 0.02)', borderRadius: 1 }}>{c.is_sensitive ? '********' : c.value}</TableCell>
                            <TableCell sx={{ color: 'text.secondary', fontSize: '11px' }}>{c.source || 'DEFAULT'}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </TableContainer>
    );
};
