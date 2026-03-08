import React from 'react';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Box, Typography, Chip, alpha, useTheme } from '@mui/material';
import { ConfigEntry } from '../types';

interface TopicConfigTabProps {
    configs: ConfigEntry[];
}

// Configs that are commonly set and displayed prominently
const IMPORTANT_KEYS = new Set([
    'cleanup.policy', 'retention.ms', 'retention.bytes', 'compression.type',
    'max.message.bytes', 'min.insync.replicas', 'segment.bytes',
    'delete.retention.ms', 'segment.ms', 'unclean.leader.election.enable',
    'message.timestamp.type', 'message.format.version'
]);

export const TopicConfigTab: React.FC<TopicConfigTabProps> = ({ configs }) => {
    const theme = useTheme();
    if (!configs || configs.length === 0) {
        return (
            <Box sx={{ py: 6, textAlign: 'center', opacity: 0.5 }}>
                <Typography variant="body2" fontWeight={600}>NO CONFIGURATION DATA AVAILABLE.</Typography>
            </Box>
        );
    }

    // Sort: important ones first, then rest alphabetically
    const sorted = [...configs].sort((a, b) => {
        const aImp = IMPORTANT_KEYS.has(a.name);
        const bImp = IMPORTANT_KEYS.has(b.name);
        if (aImp && !bImp) return -1;
        if (!aImp && bImp) return 1;
        return a.name.localeCompare(b.name);
    });

    return (
        <TableContainer component={Paper} variant="outlined">
            <Table size="small" stickyHeader>
                <TableHead>
                    <TableRow sx={{ bgcolor: 'action.hover' }}>
                        <TableCell sx={{ fontWeight: 800, fontSize: '0.7rem', letterSpacing: '0.05em' }}>CONFIG KEY</TableCell>
                        <TableCell sx={{ fontWeight: 800, fontSize: '0.7rem', letterSpacing: '0.05em' }}>VALUE</TableCell>
                        <TableCell sx={{ fontWeight: 800, fontSize: '0.7rem', letterSpacing: '0.05em' }}>SOURCE</TableCell>
                        <TableCell sx={{ fontWeight: 800, fontSize: '0.7rem', letterSpacing: '0.05em' }}>FLAGS</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {sorted.map(c => (
                        <TableRow key={c.name} hover sx={{ '& td': { borderColor: alpha(theme.palette.divider, 0.05) } }}>
                            <TableCell sx={{
                                fontFamily: 'monospace',
                                fontSize: '0.78rem',
                                fontWeight: IMPORTANT_KEYS.has(c.name) ? 700 : 500,
                                color: IMPORTANT_KEYS.has(c.name) ? 'primary.main' : 'text.primary'
                            }}>
                                {c.name}
                            </TableCell>
                            <TableCell sx={{
                                fontFamily: 'monospace',
                                fontSize: '0.78rem',
                                bgcolor: alpha(theme.palette.background.default, 0.4),
                            }}>
                                {c.is_sensitive ? (
                                    <Typography variant="caption" sx={{ color: 'error.main', fontWeight: 700 }}>••••••••</Typography>
                                ) : (
                                    c.value || <Typography component="span" variant="caption" sx={{ opacity: 0.4, fontStyle: 'italic' }}>empty</Typography>
                                )}
                            </TableCell>
                            <TableCell sx={{ fontSize: '0.7rem', color: 'text.secondary' }}>
                                {c.source?.replace('ConfigSource(', '').replace(')', '') || 'DEFAULT'}
                            </TableCell>
                            <TableCell>
                                <Box sx={{ display: 'flex', gap: 0.5 }}>
                                    {c.is_read_only && (
                                        <Chip label="READ-ONLY" size="small" sx={{ height: 16, fontSize: '9px', fontWeight: 700, opacity: 0.7 }} />
                                    )}
                                    {c.is_sensitive && (
                                        <Chip label="SENSITIVE" size="small" color="warning" sx={{ height: 16, fontSize: '9px', fontWeight: 700 }} />
                                    )}
                                </Box>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </TableContainer>
    );
};
