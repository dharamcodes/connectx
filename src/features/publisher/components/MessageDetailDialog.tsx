import React from 'react';
import {
    Dialog, DialogTitle, DialogContent, DialogActions, Stack, Typography, Chip, Box, Button, alpha, Alert, useTheme
} from '@mui/material';
import { ReplayRounded as ReplayIcon } from '@mui/icons-material';
import { HistoryEntry, tryFormatJson } from '../types';

interface MessageDetailDialogProps {
    open: boolean;
    onClose: () => void;
    entry: HistoryEntry | null;
    onReproduce: (entry: HistoryEntry) => void;
}

export const MessageDetailDialog: React.FC<MessageDetailDialogProps> = ({
    open,
    onClose,
    entry,
    onReproduce
}) => {
    const theme = useTheme();
    if (!entry) return null;

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle sx={{ fontWeight: 800, pb: 1 }}>
                <Stack direction="row" spacing={1} alignItems="center">
                    <span>Message Details</span>
                    <Chip
                        label={entry.status === 'ok' ? `✅ offset ${entry.offset}` : '❌ failed'}
                        size="small"
                        sx={{
                            fontSize: '0.65rem',
                            bgcolor: entry.status === 'ok' ? alpha(theme.palette.success.main, 0.12) : alpha(theme.palette.error.main, 0.12),
                            color: entry.status === 'ok' ? theme.palette.success.main : theme.palette.error.main
                        }}
                    />
                </Stack>
            </DialogTitle>
            <DialogContent dividers>
                <Stack spacing={1.5}>
                    <Stack direction="row" spacing={1} flexWrap="wrap">
                        <Chip label={`Topic: ${entry.topic}`} size="small" sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1), color: theme.palette.primary.light, fontSize: '0.72rem' }} />
                        <Chip label={`Partition: ${entry.partition}`} size="small" sx={{ fontSize: '0.72rem' }} />
                        <Chip label={`Format: ${entry.format}`} size="small" sx={{ fontSize: '0.72rem' }} />
                        <Chip label={new Date(entry.ts).toLocaleString()} size="small" sx={{ fontSize: '0.65rem', color: 'text.secondary' }} />
                    </Stack>

                    <Box>
                        <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>Key</Typography>
                        <Box component="pre" sx={{ m: 0, mt: 0.5, p: 1, bgcolor: alpha(theme.palette.primary.main, 0.04), borderRadius: 1, fontSize: '0.8rem', fontFamily: 'monospace', whiteSpace: 'pre-wrap', wordBreak: 'break-all', border: '1px solid', borderColor: 'divider', minHeight: 40 }}>
                            {entry.key || <em style={{ opacity: 0.4 }}>null</em>}
                        </Box>
                    </Box>

                    <Box>
                        <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>Value</Typography>
                        <Box component="pre" sx={{ m: 0, mt: 0.5, p: 1, bgcolor: alpha(theme.palette.success.main, 0.04), borderRadius: 1, fontSize: '0.8rem', fontFamily: 'monospace', whiteSpace: 'pre-wrap', wordBreak: 'break-all', border: '1px solid', borderColor: 'divider', maxHeight: 300, overflow: 'auto' }}>
                            {tryFormatJson(entry.value)}
                        </Box>
                    </Box>

                    {entry.headers.length > 0 && (
                        <Box>
                            <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>Headers</Typography>
                            <Stack spacing={0.5} sx={{ mt: 0.5 }}>
                                {entry.headers.map((h, i) => (
                                    <Stack key={i} direction="row" spacing={1}>
                                        <Typography variant="caption" sx={{ fontFamily: 'monospace', color: theme.palette.primary.main, fontWeight: 700, minWidth: 80 }}>{h.key}</Typography>
                                        <Typography variant="caption" sx={{ fontFamily: 'monospace', color: 'text.secondary' }}>{h.value}</Typography>
                                    </Stack>
                                ))}
                            </Stack>
                        </Box>
                    )}

                    {entry.status === 'error' && entry.error && (
                        <Alert severity="error" sx={{ fontSize: '0.75rem' }}>{entry.error}</Alert>
                    )}
                </Stack>
            </DialogContent>
            <DialogActions>
                <Button size="small" startIcon={<ReplayIcon />} onClick={() => { onReproduce(entry); onClose(); }}>
                    Reproduce
                </Button>
                <Button onClick={onClose}>Close</Button>
            </DialogActions>
        </Dialog>
    );
};
