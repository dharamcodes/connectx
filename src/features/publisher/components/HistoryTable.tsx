import React from 'react';
import {
    Card, CardContent, Stack, Typography, Box, IconButton, Tooltip,
    Table, TableBody, TableCell, TableHead, TableRow, TablePagination,
    Chip, alpha, Button
} from '@mui/material';
import {
    List as ListIcon, Delete as DeleteIcon, Visibility as ViewIcon,
    Replay as ReplayIcon, CheckCircle as SuccessIcon, Error as ErrorIcon
} from '@mui/icons-material';
import { HistoryEntry } from '../types';

interface HistoryTableProps {
    history: HistoryEntry[];
    page: number;
    rowsPerPage: number;
    onPageChange: (val: number) => void;
    onView: (entry: HistoryEntry) => void;
    onReproduce: (entry: HistoryEntry) => void;
    onDelete: (id: string) => void;
    onClearAll: () => void;
}

export const HistoryTable: React.FC<HistoryTableProps> = ({
    history,
    page,
    rowsPerPage,
    onPageChange,
    onView,
    onReproduce,
    onDelete,
    onClearAll
}) => {
    return (
        <Card sx={{ flex: '0 0 calc(50% - 8px)', display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
            <CardContent sx={{ p: { xs: 1.5, sm: 2 }, flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', '&:last-child': { pb: { xs: 1.5, sm: 2 } } }}>
                <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between" sx={{ mb: { xs: 1, sm: 1.5 } }}>
                    <Stack direction="row" spacing={1} alignItems="center">
                        <ListIcon sx={{ fontSize: 16, color: '#818CF8' }} />
                        <Typography variant="caption" sx={{ fontWeight: 800, textTransform: 'uppercase', color: '#818CF8', letterSpacing: '0.05em' }}>
                            Recent History
                        </Typography>
                    </Stack>
                    <Button size="small" color="error" startIcon={<DeleteIcon />} onClick={onClearAll} sx={{ fontSize: '0.65rem' }} disabled={history.length === 0}>
                        Clear All
                    </Button>
                </Stack>

                <Box sx={{ flex: 1, overflow: 'auto' }}>
                    <Table size="small" stickyHeader>
                        <TableHead>
                            <TableRow sx={{ bgcolor: 'action.hover' }}>
                                <TableCell sx={{ fontSize: '0.65rem', fontWeight: 800, color: 'text.secondary' }}>TIME</TableCell>
                                <TableCell sx={{ fontSize: '0.65rem', fontWeight: 800, color: 'text.secondary' }}>TOPIC</TableCell>
                                <TableCell sx={{ fontSize: '0.65rem', fontWeight: 800, color: 'text.secondary' }}>PAYLOAD</TableCell>
                                <TableCell sx={{ fontSize: '0.65rem', fontWeight: 800, color: 'text.secondary' }}>STATE</TableCell>
                                <TableCell align="right" sx={{ fontSize: '0.65rem', fontWeight: 800, color: 'text.secondary' }}>ACTIONS</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {history.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((e) => (
                                <TableRow key={e.id} hover sx={{ '& td': { py: 0.5 } }}>
                                    <TableCell sx={{ fontSize: '0.7rem', color: 'text.secondary', whiteSpace: 'nowrap' }}>
                                        {new Date(e.ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                    </TableCell>
                                    <TableCell sx={{ fontSize: '0.7rem', fontWeight: 700, color: 'primary.main', maxWidth: 100, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                        {e.topic}
                                    </TableCell>
                                    <TableCell sx={{ fontSize: '0.7rem', maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', opacity: 0.7, fontFamily: 'monospace' }}>
                                        {e.value}
                                    </TableCell>
                                    <TableCell>
                                        <Tooltip title={e.status === 'ok' ? `Offset: ${e.offset}` : `Error: ${e.error}`}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', color: e.status === 'ok' ? 'success.main' : 'error.main' }}>
                                                {e.status === 'ok' ? <SuccessIcon sx={{ fontSize: 14 }} /> : <ErrorIcon sx={{ fontSize: 14 }} />}
                                            </Box>
                                        </Tooltip>
                                    </TableCell>
                                    <TableCell align="right">
                                        <Stack direction="row" spacing={0.25} justifyContent="flex-end">
                                            <Tooltip title="View Details"><IconButton size="small" onClick={() => onView(e)}><ViewIcon sx={{ fontSize: 14 }} /></IconButton></Tooltip>
                                            <Tooltip title="Reproduce"><IconButton size="small" color="primary" onClick={() => onReproduce(e)}><ReplayIcon sx={{ fontSize: 14 }} /></IconButton></Tooltip>
                                            <Tooltip title="Remove Record"><IconButton size="small" color="error" onClick={() => onDelete(e.id)}><DeleteIcon sx={{ fontSize: 14 }} /></IconButton></Tooltip>
                                        </Stack>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {history.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={5} align="center" sx={{ py: 4, color: 'text.secondary', fontSize: '0.75rem' }}>
                                        No messages produced yet.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </Box>
                <TablePagination
                    component="div"
                    count={history.length}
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
