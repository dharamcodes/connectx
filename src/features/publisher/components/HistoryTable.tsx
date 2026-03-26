import React from 'react';
import {
    Card, CardContent, Stack, Typography, Box, IconButton, Tooltip,
    Table, TableBody, TableCell, TableHead, TableRow, TablePagination,
    Button, alpha, useTheme
} from '@mui/material';
import { ListRounded as ListIcon, DeleteRounded as DeleteIcon, VisibilityRounded as ViewIcon, ReplayRounded as ReplayIcon, CheckCircleRounded as SuccessIcon, ErrorRounded as ErrorIcon } from '@mui/icons-material';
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
    history, page, rowsPerPage, onPageChange, onView, onReproduce, onDelete, onClearAll
}) => {
    const theme = useTheme();
    return (
        <Card sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
            <CardContent sx={{ p: { xs: 1.5, sm: 2 }, flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', '&:last-child': { pb: { xs: 1.5, sm: 2 } } }}>
                <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between" sx={{ mb: { xs: 1, sm: 1.5 } }}>
                    <Stack direction="row" spacing={1} alignItems="center">
                        <ListIcon sx={{ fontSize: 16, color: 'secondary.light' }} />
                        <Typography variant="caption" sx={{ fontWeight: 800, textTransform: 'uppercase', color: 'secondary.light', letterSpacing: '0.05em' }}>
                            RECENT HISTORY
                        </Typography>
                    </Stack>
                    <Button size="small" color="error" startIcon={<DeleteIcon />} onClick={onClearAll} sx={{ fontSize: '0.65rem' }} disabled={history.length === 0}>
                        CLEAR ALL
                    </Button>
                </Stack>

                <Box sx={{ flex: 1, overflow: 'auto' }}>
                    <Table size="small" stickyHeader sx={{ tableLayout: 'fixed' }}>
                        <colgroup>
                            <col style={{ width: '4px' }} />
                            <col style={{ width: '17%' }} />
                            <col style={{ width: '22%' }} />
                            <col style={{ width: '7%' }} />
                            <col style={{ width: '30%' }} />
                            <col style={{ width: '8%' }} />
                            <col style={{ width: '14%' }} />
                        </colgroup>
                        <TableHead>
                            <TableRow>
                                <TableCell sx={{ p: 0, bgcolor: 'transparent', border: 0 }} />
                                <TableCell>TIME</TableCell>
                                <TableCell>TOPIC</TableCell>
                                <TableCell>PART</TableCell>
                                <TableCell>PAYLOAD</TableCell>
                                <TableCell align="center">STATE</TableCell>
                                <TableCell align="right">ACTIONS</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {history.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((e) => (
                                <TableRow key={e.id} hover sx={{
                                    '& td': { py: 0.5, px: 1 },
                                    animation: 'fadeInUp 0.2s ease both',
                                }}>
                                    {/* Status left-border indicator */}
                                    <TableCell sx={{
                                        p: 0, width: 4,
                                        bgcolor: e.status === 'ok'
                                            ? alpha(theme.palette.success.main, 0.7)
                                            : alpha(theme.palette.error.main, 0.7),
                                        border: 0,
                                    }} />
                                    <TableCell sx={{ fontSize: '0.7rem', color: 'text.secondary', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                        {new Date(e.ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                    </TableCell>
                                    <TableCell sx={{ fontSize: '0.7rem', fontWeight: 700, color: 'primary.light', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                        {e.topic}
                                    </TableCell>
                                    <TableCell sx={{ fontSize: '0.7rem', color: 'text.secondary', fontFamily: 'monospace' }}>
                                        {e.partition}
                                    </TableCell>
                                    <TableCell sx={{ fontSize: '0.7rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', opacity: 0.75, fontFamily: 'monospace' }}>
                                        {e.key && (
                                            <Typography component="span" sx={{
                                                fontSize: '0.65rem',
                                                bgcolor: alpha(theme.palette.primary.main, 0.08),
                                                color: 'primary.light',
                                                px: 0.6, py: 0.1, borderRadius: 1,
                                                mr: 0.5, border: '1px solid',
                                                borderColor: alpha(theme.palette.primary.main, 0.2),
                                                display: 'inline-block', maxWidth: 60,
                                                overflow: 'hidden', textOverflow: 'ellipsis',
                                                verticalAlign: 'bottom',
                                            }}>
                                                {e.key}
                                            </Typography>
                                        )}
                                        {e.value || '—'}
                                    </TableCell>
                                    <TableCell align="center">
                                        <Tooltip title={e.status === 'ok' ? `Offset: ${e.offset}` : `Error: ${e.error}`}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: e.status === 'ok' ? 'success.main' : 'error.main' }}>
                                                {e.status === 'ok' ? <SuccessIcon sx={{ fontSize: 16 }} /> : <ErrorIcon sx={{ fontSize: 16 }} />}
                                            </Box>
                                        </Tooltip>
                                    </TableCell>
                                    <TableCell align="right">
                                        <Stack direction="row" spacing={0} justifyContent="flex-end">
                                            <Tooltip title="View Details"><IconButton size="small" onClick={() => onView(e)}><ViewIcon sx={{ fontSize: 16 }} /></IconButton></Tooltip>
                                            <Tooltip title="Reproduce"><IconButton size="small" color="primary" onClick={() => onReproduce(e)}><ReplayIcon sx={{ fontSize: 16 }} /></IconButton></Tooltip>
                                            <Tooltip title="Remove Record"><IconButton size="small" color="error" onClick={() => onDelete(e.id)}><DeleteIcon sx={{ fontSize: 16 }} /></IconButton></Tooltip>
                                        </Stack>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {history.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                                            No messages produced yet
                                        </Typography>
                                        <Typography variant="caption" color="text.disabled">
                                            Send a message and it will appear here
                                        </Typography>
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
                    labelDisplayedRows={({ from, to, count }) => `${from}–${to} of ${count}`}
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
