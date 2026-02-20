import React from 'react';
import {
    Card, CardContent, Stack, Typography, Box, Table, TableBody, TableCell,
    TableHead, TableRow, TablePagination, CircularProgress, IconButton, Tooltip, alpha, useTheme
} from '@mui/material';
import { CircleRounded as DotIcon, StopRounded as StopIcon, DeleteSweepRounded as ClearIcon, VisibilityRounded as ViewIcon } from '@mui/icons-material';
import { ConsumedMessage } from '../../../store/KafkaContext';

interface LiveMessageStreamProps {
    messages: ConsumedMessage[];
    isConsuming: boolean;
    onStop: () => void;
    onClear: () => void;
    onViewDetail: (msg: ConsumedMessage) => void;
    page: number;
    rowsPerPage: number;
    onPageChange: (val: number) => void;
}

export const LiveMessageStream: React.FC<LiveMessageStreamProps> = ({
    messages,
    isConsuming,
    onStop,
    onClear,
    onViewDetail,
    page,
    rowsPerPage,
    onPageChange
}) => {
    const theme = useTheme();
    return (
        <Card sx={{ flex: 1.5, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
            <CardContent sx={{ p: { xs: 1.5, sm: 2 }, flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', '&:last-child': { pb: { xs: 1, sm: 1.5 } } }}>
                <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between" sx={{ mb: { xs: 0.5, sm: 1 } }}>
                    <Stack direction="row" spacing={1} alignItems="center">
                        <DotIcon sx={{ fontSize: 10, color: isConsuming ? theme.palette.success.main : theme.palette.text.secondary }} className={isConsuming ? "pulse" : ""} />
                        <Typography variant="caption" sx={{ fontWeight: 800, textTransform: 'uppercase', color: isConsuming ? theme.palette.success.main : 'text.secondary', letterSpacing: '0.05em' }}>
                            {isConsuming ? 'Live Message Stream' : 'Stream Paused'}
                        </Typography>
                    </Stack>
                    <Stack direction="row" spacing={0.5}>
                        {isConsuming && (
                            <Tooltip title="Stop Stream">
                                <IconButton size="small" onClick={onStop} sx={{ color: 'error.main' }}>
                                    <StopIcon sx={{ fontSize: 16 }} />
                                </IconButton>
                            </Tooltip>
                        )}
                        <Tooltip title="Clear History">
                            <IconButton size="small" onClick={onClear} disabled={messages.length === 0}>
                                <ClearIcon sx={{ fontSize: 16 }} />
                            </IconButton>
                        </Tooltip>
                    </Stack>
                </Stack>

                <Box sx={{ flex: 1, overflow: 'auto' }}>
                    <Table size="small" stickyHeader>
                        <TableHead>
                            <TableRow sx={{ bgcolor: 'action.hover' }}>
                                <TableCell sx={{ fontSize: '0.65rem', fontWeight: 800 }}>TIME</TableCell>
                                <TableCell sx={{ fontSize: '0.65rem', fontWeight: 800 }}>TOPIC</TableCell>
                                <TableCell sx={{ fontSize: '0.65rem', fontWeight: 800 }}>PART</TableCell>
                                <TableCell sx={{ fontSize: '0.65rem', fontWeight: 800 }}>OFF</TableCell>
                                <TableCell sx={{ fontSize: '0.65rem', fontWeight: 800 }}>KEY</TableCell>
                                <TableCell sx={{ fontSize: '0.65rem', fontWeight: 800 }}>VALUE</TableCell>
                                <TableCell align="right" sx={{ fontSize: '0.65rem', fontWeight: 800 }}>VIEW</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {messages.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((m, idx) => (
                                <TableRow
                                    key={`${m.timestamp_ms}-${m.offset}-${idx}`}
                                    hover
                                    sx={{ '& td': { py: 0.5 } }}
                                >
                                    <TableCell sx={{ fontSize: '0.7rem', color: 'text.secondary', whiteSpace: 'nowrap' }}>
                                        {new Date(m.timestamp_ms).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                    </TableCell>
                                    <TableCell sx={{ fontSize: '0.7rem', fontWeight: 700, color: 'primary.main', maxWidth: 80, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                        {m.topic}
                                    </TableCell>
                                    <TableCell sx={{ fontSize: '0.7rem', fontWeight: 700 }}>
                                        {m.partition}
                                    </TableCell>
                                    <TableCell sx={{ fontSize: '0.7rem', fontFamily: 'monospace' }}>
                                        {m.offset}
                                    </TableCell>
                                    <TableCell sx={{ fontSize: '0.7rem', fontFamily: 'monospace', maxWidth: 80, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                        {m.key || '-'}
                                    </TableCell>
                                    <TableCell sx={{ fontSize: '0.7rem', fontFamily: 'monospace', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                        {m.value}
                                    </TableCell>
                                    <TableCell align="right">
                                        <Tooltip title="View Message Detail">
                                            <IconButton size="small" onClick={() => onViewDetail(m)} sx={{ color: 'primary.main', bgcolor: alpha(theme.palette.primary.main, 0.05) }}>
                                                <ViewIcon sx={{ fontSize: 16 }} />
                                            </IconButton>
                                        </Tooltip>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {messages.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                                        <Typography variant="body2" color="text.secondary">
                                            {isConsuming ? 'Waiting for messages...' : 'No messages in buffer.'}
                                        </Typography>
                                        {isConsuming && <CircularProgress size={20} sx={{ mt: 2, opacity: 0.5 }} />}
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </Box>
                <TablePagination
                    component="div"
                    count={messages.length}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={(_, p) => onPageChange(p)}
                    rowsPerPageOptions={[]}
                    labelDisplayedRows={({ from, to, count }) => `${from}-${to} of ${count}`}
                    sx={{ '& .MuiTablePagination-toolbar': { minHeight: 32, px: 1 }, borderTop: '1px solid', borderColor: 'divider' }}
                />
            </CardContent>
        </Card>
    );
};
