import React from 'react';
import {
    Card, CardContent, Box, IconButton, Stack, Typography,
    Table, TableBody, TableCell, TableHead, TableRow, TablePagination,
    Chip, alpha, CircularProgress, useTheme
} from '@mui/material';
import { RefreshRounded as RefreshIcon, DeleteRounded as DeleteIcon, GroupRounded as GroupIcon } from '@mui/icons-material';
import { ConsumerGroup, STATE_COLORS } from '../types';

interface ConsumerGroupsTableProps {
    groups: ConsumerGroup[];
    loading: boolean;
    page: number;
    rowsPerPage: number;
    onPageChange: (val: number) => void;
    onRefresh: () => void;
    onDelete: (id: string) => void;
}

export const ConsumerGroupsTable: React.FC<ConsumerGroupsTableProps> = ({
    groups,
    loading,
    page,
    rowsPerPage,
    onPageChange,
    onRefresh,
    onDelete
}) => {
    const theme = useTheme();
    return (
        <Card sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
            <CardContent sx={{ p: { xs: 1.5, sm: 2 }, flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', '&:last-child': { pb: { xs: 1.5, sm: 2 } } }}>
                <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between" sx={{ mb: { xs: 1, sm: 1.5 } }}>
                    <Stack direction="row" spacing={1} alignItems="center">
                        <GroupIcon sx={{ fontSize: 16, color: '#FCD34D' }} />
                        <Typography variant="caption" sx={{ fontWeight: 800, textTransform: 'uppercase', color: '#FCD34D', letterSpacing: '0.05em' }}>
                            GROUP MANAGEMENT
                        </Typography>
                    </Stack>
                    <IconButton size="small" onClick={onRefresh} disabled={loading}>
                        {loading ? <CircularProgress size={14} /> : <RefreshIcon sx={{ fontSize: 14 }} />}
                    </IconButton>
                </Stack>

                <Box sx={{ flex: 1, overflow: 'auto' }}>
                    <Table size="small" stickyHeader sx={{ tableLayout: 'fixed' }}>
                        <colgroup>
                            <col style={{ width: '30%' }} />
                            <col style={{ width: '15%' }} />
                            <col style={{ width: '10%' }} />
                            <col style={{ width: '25%' }} />
                            <col style={{ width: '10%' }} />
                            <col style={{ width: '10%' }} />
                        </colgroup>
                        <TableHead>
                            <TableRow sx={{ bgcolor: 'action.hover' }}>
                                <TableCell sx={{ fontSize: '0.65rem', fontWeight: 800, color: 'text.secondary', px: 1 }}>ID</TableCell>
                                <TableCell sx={{ fontSize: '0.65rem', fontWeight: 800, color: 'text.secondary', px: 1 }}>STATE</TableCell>
                                <TableCell sx={{ fontSize: '0.65rem', fontWeight: 800, color: 'text.secondary', px: 1 }}>MEMBERS</TableCell>
                                <TableCell sx={{ fontSize: '0.65rem', fontWeight: 800, color: 'text.secondary', px: 1 }}>TOPICS</TableCell>
                                <TableCell sx={{ fontSize: '0.65rem', fontWeight: 800, color: 'text.secondary', px: 1 }}>LAG</TableCell>
                                <TableCell align="right" sx={{ fontSize: '0.65rem', fontWeight: 800, color: 'text.secondary', px: 1 }}>ACTIONS</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {groups.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((g) => (
                                <TableRow key={g.id} hover sx={{ '& td': { py: 0.75, px: 1 } }}>
                                    <TableCell sx={{ fontSize: '0.8rem', fontWeight: 700, fontFamily: 'monospace', color: 'primary.main', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{g.id}</TableCell>
                                    <TableCell>
                                        <Chip
                                            label={g.state}
                                            size="small"
                                            sx={{
                                                height: 18, fontSize: '0.65rem', fontWeight: 700,
                                                color: STATE_COLORS[g.state] || theme.palette.text.secondary,
                                                bgcolor: alpha(STATE_COLORS[g.state] || theme.palette.text.secondary, 0.1)
                                            }}
                                        />
                                    </TableCell>
                                    <TableCell sx={{ fontSize: '0.75rem', fontWeight: 600 }}>{g.members}</TableCell>
                                    <TableCell sx={{ fontSize: '0.75rem', color: 'text.secondary', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{g.topics.slice(0, 2).join(', ')}{g.topics.length > 2 ? '...' : ''}</TableCell>
                                    <TableCell sx={{ fontSize: '0.75rem', color: g.total_lag > 0 ? theme.palette.error.main : 'success.main', fontWeight: 800 }}>{g.total_lag.toLocaleString()}</TableCell>
                                    <TableCell align="right">
                                        <IconButton
                                            size="small"
                                            color="error"
                                            id={`delete-btn-${g.id}`}
                                            onClick={() => {
                                                console.log('[ConsumerGroupsTable] Delete clicked for:', g.id);
                                                onDelete(g.id);
                                            }}
                                        >
                                            <DeleteIcon sx={{ fontSize: 14 }} />
                                        </IconButton>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {groups.length === 0 && !loading && (
                                <TableRow><TableCell colSpan={6} align="center" sx={{ py: 3, opacity: 0.5 }}>NO CONSUMER GROUPS FOUND.</TableCell></TableRow>
                            )}
                        </TableBody>
                    </Table>
                </Box>
                <TablePagination
                    component="div"
                    count={groups.length}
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
