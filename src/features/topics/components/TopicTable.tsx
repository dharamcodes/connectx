import React from 'react';
import {
    Box,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    IconButton,
    Tooltip,
    Chip,
    Typography,
    TablePagination,
    Stack
} from '@mui/material';
import {
    RemoveRedEye as ViewIcon,
    Edit as EditIcon,
    Delete as DeleteIcon
} from '@mui/icons-material';
import { Topic } from '../types';

interface TopicTableProps {
    topics: Topic[];
    loading: boolean;
    onViewDetails: (topic: Topic) => void;
    onEdit: (topic: Topic) => void;
    onDelete: (topicName: string) => void;
    paginated: boolean;
    page: number;
    rowsPerPage: number;
    onPageChange: (event: unknown, newPage: number) => void;
    onRowsPerPageChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

export const TopicTable: React.FC<TopicTableProps> = ({
    topics,
    loading,
    onViewDetails,
    onEdit,
    onDelete,
    paginated,
    page,
    rowsPerPage,
    onPageChange,
    onRowsPerPageChange
}) => {
    const displayTopics = paginated
        ? topics.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
        : topics;

    return (
        <Box sx={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
            <TableContainer sx={{ flex: 1, overflow: 'auto' }}>
                <Table stickyHeader size="small">
                    <TableHead>
                        <TableRow>
                            <TableCell sx={{ fontWeight: 700, width: '30%' }}>TOPIC NAME</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>PARTITIONS</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>CLEANUP</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>RETENTION</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>SIZE</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>STATUS</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 700 }}>ACTIONS</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {displayTopics.map((topic) => (
                            <TableRow key={topic.name} hover sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                                <TableCell sx={{ fontWeight: 600, color: 'primary.main' }}>
                                    {topic.name}
                                    {topic.is_internal && (
                                        <Chip label="internal" size="small" sx={{ ml: 1, height: 16, fontSize: '9px', fontWeight: 700, textTransform: 'uppercase' }} />
                                    )}
                                </TableCell>
                                <TableCell>{topic.partitions}</TableCell>
                                <TableCell>
                                    <Chip
                                        label={topic.cleanup_policy}
                                        size="small"
                                        variant="outlined"
                                        sx={{ height: 20, fontSize: '10px', textTransform: 'uppercase', fontWeight: 700 }}
                                    />
                                </TableCell>
                                <TableCell>{(topic.retention_ms / (1000 * 60 * 60 * 24)).toFixed(0)}d</TableCell>
                                <TableCell>{(topic.size_bytes / (1024 * 1024)).toFixed(2)} MB</TableCell>
                                <TableCell>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                        <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: topic.status === 'Healthy' ? 'success.main' : 'warning.main' }} />
                                        <Typography variant="caption" fontWeight={700}>{topic.status}</Typography>
                                    </Box>
                                </TableCell>
                                <TableCell align="right">
                                    <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                                        <Tooltip title="View Details">
                                            <IconButton size="small" onClick={() => onViewDetails(topic)} color="primary">
                                                <ViewIcon sx={{ fontSize: 18 }} />
                                            </IconButton>
                                        </Tooltip>
                                        <Tooltip title="Edit Config">
                                            <IconButton size="small" onClick={() => onEdit(topic)} color="info">
                                                <EditIcon sx={{ fontSize: 18 }} />
                                            </IconButton>
                                        </Tooltip>
                                        <Tooltip title="Delete Topic">
                                            <IconButton size="small" onClick={() => onDelete(topic.name)} color="error">
                                                <DeleteIcon sx={{ fontSize: 18 }} />
                                            </IconButton>
                                        </Tooltip>
                                    </Stack>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
            {paginated && (
                <TablePagination
                    rowsPerPageOptions={[5, 10, 25]}
                    component="div"
                    count={topics.length}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={onPageChange}
                    onRowsPerPageChange={onRowsPerPageChange}
                    sx={{ borderTop: 1, borderColor: 'divider' }}
                />
            )}
        </Box>
    );
};
