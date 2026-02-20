import React from 'react';
import {
    Card, CardContent, Stack, Typography, Box, IconButton,
    Table, TableBody, TableCell, TableHead, TableRow, TablePagination,
    Chip, alpha, CircularProgress, useTheme
} from '@mui/material';
import { BarChartRounded as BarChartIcon, RefreshRounded as RefreshIcon } from '@mui/icons-material';
import { TopicStat } from '../types';

interface TopicStatsTableProps {
    stats: TopicStat[];
    loading: boolean;
    page: number;
    rowsPerPage: number;
    onPageChange: (val: number) => void;
    onRefresh: () => void;
}

export const TopicStatsTable: React.FC<TopicStatsTableProps> = ({
    stats,
    loading,
    page,
    rowsPerPage,
    onPageChange,
    onRefresh
}) => {
    const theme = useTheme();
    return (
        <Card sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
            <CardContent sx={{ p: { xs: 1.5, sm: 2 }, flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', '&:last-child': { pb: { xs: 1.5, sm: 2 } } }}>
                <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between" sx={{ mb: { xs: 1, sm: 1.5 } }}>
                    <Stack direction="row" spacing={1} alignItems="center">
                        <BarChartIcon sx={{ fontSize: 16, color: theme.palette.success.main }} />
                        <Typography variant="caption" sx={{ fontWeight: 800, textTransform: 'uppercase', color: theme.palette.success.main, letterSpacing: '0.05em' }}>
                            Topic Overview
                        </Typography>
                    </Stack>
                    <IconButton size="small" onClick={onRefresh} disabled={loading}>
                        {loading ? <CircularProgress size={14} /> : <RefreshIcon sx={{ fontSize: 14 }} />}
                    </IconButton>
                </Stack>

                <Box sx={{ flex: 1, overflow: 'auto' }}>
                    <Table size="small" stickyHeader>
                        <TableHead>
                            <TableRow sx={{ bgcolor: 'action.hover' }}>
                                <TableCell sx={{ fontSize: '0.65rem', fontWeight: 800, color: 'text.secondary' }}>NAME</TableCell>
                                <TableCell sx={{ fontSize: '0.65rem', fontWeight: 800, color: 'text.secondary' }}>PARTITIONS</TableCell>
                                <TableCell sx={{ fontSize: '0.65rem', fontWeight: 800, color: 'text.secondary' }}>TOTAL MSGS</TableCell>
                                <TableCell sx={{ fontSize: '0.65rem', fontWeight: 800, color: 'text.secondary' }}>GROUPS</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {stats.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((t) => (
                                <TableRow key={t.name} hover sx={{ '& td': { py: 1 } }}>
                                    <TableCell sx={{ fontSize: '0.75rem', fontWeight: 700, color: 'primary.main' }}>
                                        {t.name}
                                    </TableCell>
                                    <TableCell sx={{ fontSize: '0.75rem' }}>
                                        <Chip label={t.partitions} size="small" variant="outlined" sx={{ height: 18, fontSize: '0.65rem', fontWeight: 700 }} />
                                    </TableCell>
                                    <TableCell sx={{ fontSize: '0.75rem', fontWeight: 800, fontFamily: 'monospace' }}>
                                        {t.total_messages.toLocaleString()}
                                    </TableCell>
                                    <TableCell>
                                        <Chip
                                            label={`${t.consumer_groups} groups`}
                                            size="small"
                                            sx={{ height: 18, fontSize: '0.65rem', fontWeight: 700, bgcolor: alpha(theme.palette.success.main, 0.1), color: theme.palette.success.main }}
                                        />
                                    </TableCell>
                                </TableRow>
                            ))}
                            {stats.length === 0 && !loading && (
                                <TableRow>
                                    <TableCell colSpan={4} align="center" sx={{ py: 4, color: 'text.secondary', fontSize: '0.75rem' }}>
                                        No topics found.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </Box>
                <TablePagination
                    component="div"
                    count={stats.length}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={(_, p) => onPageChange(p)}
                    rowsPerPageOptions={[]}
                    labelDisplayedRows={({ from, to, count }) => `${from}-${to} of ${count}`}
                    sx={{
                        '& .MuiTablePagination-toolbar': { minHeight: 36, px: 1 },
                        '& .MuiTablePagination-actions': { ml: 0.5 },
                        borderTop: '1px solid', borderColor: 'divider'
                    }}
                />
            </CardContent>
        </Card>
    );
};
