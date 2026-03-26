import React, { useRef } from 'react';
import {
    Card, CardContent, Stack, Typography, Box, Table, TableBody, TableCell,
    TableHead, TableRow, TablePagination, CircularProgress, IconButton, Tooltip, alpha, useTheme, Button, Chip
} from '@mui/material';
import { FiberManualRecordRounded as LiveDotIcon, StopRounded as StopIcon, DeleteSweepRounded as ClearIcon, VisibilityRounded as ViewIcon, PauseCircleRounded as PausedIcon } from '@mui/icons-material';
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
    messages, isConsuming, onStop, onClear, onViewDetail, page, rowsPerPage, onPageChange
}) => {
    const theme = useTheme();
    const prevCountRef = useRef(messages.length);
    const newRowIds = useRef(new Set<string>());

    // Track newly arrived rows for flash animation
    if (messages.length > prevCountRef.current) {
        const newCount = messages.length - prevCountRef.current;
        messages.slice(0, newCount).forEach(m => {
            const id = `${m.timestamp_ms}-${m.offset}-${m.partition}`;
            newRowIds.current.add(id);
        });
    }
    prevCountRef.current = messages.length;

    return (
        <Card sx={{ flex: 1.5, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
            <CardContent sx={{ p: { xs: 1.5, sm: 2 }, flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', '&:last-child': { pb: { xs: 1.5, sm: 2 } } }}>
                <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between" sx={{ mb: { xs: 1, sm: 1.5 } }}>
                    <Stack direction="row" spacing={1} alignItems="center">
                        {/* Animated LIVE badge */}
                        <Chip
                            icon={
                                <LiveDotIcon sx={{
                                    fontSize: '10px !important',
                                    color: isConsuming ? `${theme.palette.success.light} !important` : `${theme.palette.text.disabled} !important`,
                                    animation: isConsuming ? 'pulse 1.4s infinite ease-in-out' : 'none',
                                }} />
                            }
                            label={isConsuming ? 'LIVE' : 'PAUSED'}
                            size="small"
                            sx={{
                                height: 20, fontSize: '0.6rem', fontWeight: 800,
                                letterSpacing: '0.06em',
                                bgcolor: isConsuming ? alpha(theme.palette.success.main, 0.12) : alpha(theme.palette.text.disabled, 0.08),
                                color: isConsuming ? 'success.light' : 'text.disabled',
                                border: '1px solid',
                                borderColor: isConsuming ? alpha(theme.palette.success.main, 0.3) : alpha(theme.palette.text.disabled, 0.15),
                                borderRadius: 1,
                                '& .MuiChip-icon': { ml: 0.5 },
                            }}
                        />
                        <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', letterSpacing: '0.04em' }}>
                            MESSAGE STREAM
                        </Typography>
                        {messages.length > 0 && (
                            <Typography variant="caption" sx={{
                                color: 'text.disabled', fontSize: '0.65rem',
                                bgcolor: 'action.hover', px: 0.75, py: 0.1, borderRadius: 1,
                            }}>
                                {messages.length}
                            </Typography>
                        )}
                    </Stack>
                    <Stack direction="row" spacing={0.5} alignItems="center">
                        {isConsuming && (
                            <Tooltip title="Stop Stream">
                                <IconButton size="small" onClick={onStop} sx={{
                                    color: 'error.main',
                                    bgcolor: alpha(theme.palette.error.main, 0.07),
                                    '&:hover': { bgcolor: alpha(theme.palette.error.main, 0.15) },
                                    borderRadius: 1.5,
                                }}>
                                    <StopIcon sx={{ fontSize: 15 }} />
                                </IconButton>
                            </Tooltip>
                        )}
                        <Tooltip title="Clear Messages">
                            <span>
                                <Button size="small" color="error" startIcon={<ClearIcon sx={{ fontSize: '14px !important' }} />}
                                    onClick={onClear} disabled={messages.length === 0}
                                    sx={{ fontSize: '0.65rem', py: 0.3, minWidth: 0 }}>
                                    CLEAR
                                </Button>
                            </span>
                        </Tooltip>
                    </Stack>
                </Stack>

                <Box sx={{ flex: 1, overflow: 'auto' }}>
                    <Table size="small" stickyHeader sx={{ tableLayout: 'fixed' }}>
                        <colgroup>
                            <col style={{ width: '14%' }} />
                            <col style={{ width: '20%' }} />
                            <col style={{ width: '9%' }} />
                            <col style={{ width: '10%' }} />
                            <col style={{ width: '16%' }} />
                            <col style={{ width: '21%' }} />
                            <col style={{ width: '10%' }} />
                        </colgroup>
                        <TableHead>
                            <TableRow>
                                <TableCell>TIME</TableCell>
                                <TableCell>TOPIC</TableCell>
                                <TableCell>PARTITION</TableCell>
                                <TableCell>OFFSET</TableCell>
                                <TableCell>KEY</TableCell>
                                <TableCell>VALUE</TableCell>
                                <TableCell align="right">VIEW</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {messages.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((m, idx) => {
                                const rowId = `${m.timestamp_ms}-${m.offset}-${m.partition}`;
                                const isNew = newRowIds.current.has(rowId);
                                if (isNew) {
                                    // schedule removal after animation
                                    setTimeout(() => newRowIds.current.delete(rowId), 1500);
                                }
                                return (
                                    <TableRow
                                        key={`${rowId}-${idx}`}
                                        hover
                                        sx={{
                                            '& td': { py: 0.5, px: 1 },
                                            animation: isNew ? 'flashHighlight 1.2s ease forwards' : undefined,
                                        }}
                                    >
                                        <TableCell sx={{ fontSize: '0.68rem', color: 'text.secondary', whiteSpace: 'nowrap' }}>
                                            {new Date(m.timestamp_ms).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                        </TableCell>
                                        <TableCell sx={{ fontSize: '0.7rem', fontWeight: 700, color: 'primary.light', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                            {m.topic}
                                        </TableCell>
                                        <TableCell sx={{ fontSize: '0.7rem', fontFamily: 'monospace', color: 'text.secondary', fontWeight: 600 }}>
                                            {m.partition}
                                        </TableCell>
                                        <TableCell sx={{ fontSize: '0.7rem', fontFamily: 'monospace', color: 'text.secondary' }}>
                                            {m.offset}
                                        </TableCell>
                                        <TableCell sx={{ fontSize: '0.7rem', fontFamily: 'monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'text.secondary' }}>
                                            {m.key || '—'}
                                        </TableCell>
                                        <TableCell sx={{ fontSize: '0.7rem', fontFamily: 'monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', opacity: 0.8 }}>
                                            {m.value || '—'}
                                        </TableCell>
                                        <TableCell align="right">
                                            <Tooltip title="View Message Detail">
                                                <IconButton size="small" onClick={() => onViewDetail(m)} sx={{
                                                    color: 'primary.main',
                                                    bgcolor: alpha(theme.palette.primary.main, 0.06),
                                                    borderRadius: 1.5,
                                                    '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.14) },
                                                }}>
                                                    <ViewIcon sx={{ fontSize: 14 }} />
                                                </IconButton>
                                            </Tooltip>
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                            {messages.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5 }}>
                                            {isConsuming ? (
                                                <>
                                                    <CircularProgress size={24} sx={{ opacity: 0.5 }} />
                                                    <Typography variant="caption" color="text.secondary">
                                                        Waiting for messages...
                                                    </Typography>
                                                </>
                                            ) : (
                                                <>
                                                    <PausedIcon sx={{ fontSize: 32, color: 'text.disabled', opacity: 0.4 }} />
                                                    <Typography variant="caption" color="text.disabled">
                                                        Stream is paused. Start consuming to see messages.
                                                    </Typography>
                                                </>
                                            )}
                                        </Box>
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
