import React from 'react';
import {
    Dialog, DialogTitle, DialogContent, DialogActions, Button,
    Typography, Box, Stack, Divider, Chip, alpha
} from '@mui/material';
import { DataObjectRounded as DataIcon, AccessTimeRounded as TimeIcon, TagRounded as TagIcon } from '@mui/icons-material';
import { ConsumedMessage } from '../../../store/KafkaContext';

interface MessageDetailDialogProps {
    open: boolean;
    onClose: () => void;
    message: ConsumedMessage | null;
}

export const MessageDetailDialog: React.FC<MessageDetailDialogProps> = ({
    open, onClose, message
}) => {
    if (!message) return null;

    const formattedValue = (() => {
        try {
            return JSON.stringify(JSON.parse(message.value || ''), null, 2);
        } catch {
            return message.value || '';
        }
    })();

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1, borderBottom: 1, borderColor: 'divider' }}>
                <DataIcon color="primary" />
                <Typography variant="h6" fontWeight={800}>Message Details</Typography>
            </DialogTitle>
            <DialogContent sx={{ p: 0, bgcolor: (theme) => alpha(theme.palette.background.default, 0.4) }}>
                <Box sx={{ p: 3 }}>
                    <Stack direction="row" spacing={3} sx={{ mb: 3 }}>
                        <Box>
                            <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                                <TimeIcon sx={{ fontSize: 14 }} /> TIMESTAMP
                            </Typography>
                            <Typography variant="body2" fontWeight={700}>
                                {new Date(message.timestamp_ms).toLocaleString()}
                            </Typography>
                        </Box>
                        <Box>
                            <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                                <TagIcon sx={{ fontSize: 14 }} /> PARTITION / OFFSET
                            </Typography>
                            <Typography variant="body2" fontWeight={700}>
                                {message.partition} / {message.offset}
                            </Typography>
                        </Box>
                        <Box>
                            <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                                KEY
                            </Typography>
                            <Typography variant="body2" component="code" sx={{ fontWeight: 700, fontFamily: 'monospace', color: 'primary.main' }}>
                                {message.key || 'null'}
                            </Typography>
                        </Box>
                    </Stack>

                    {message.headers && message.headers.length > 0 && (
                        <Box sx={{ mb: 3 }}>
                            <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ display: 'block', mb: 1 }}>HEADERS</Typography>
                            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                                {message.headers.map(([k, v], i) => (
                                    <Chip
                                        key={i}
                                        label={`${k}: ${v}`}
                                        size="small"
                                        variant="outlined"
                                        sx={{ borderRadius: 1, fontSize: '0.7rem' }}
                                    />
                                ))}
                            </Stack>
                        </Box>
                    )}

                    <Divider sx={{ mb: 2 }} />

                    <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ display: 'block', mb: 1 }}>PAYLOAD</Typography>
                    <Box sx={{
                        p: 2,
                        bgcolor: 'background.paper',
                        borderRadius: 1,
                        border: '1px solid',
                        borderColor: 'divider',
                        maxHeight: 400,
                        overflow: 'auto'
                    }}>
                        <Typography
                            variant="body2"
                            component="pre"
                            sx={{
                                fontFamily: 'monospace',
                                whiteSpace: 'pre-wrap',
                                wordBreak: 'break-all',
                                fontSize: '0.85rem'
                            }}
                        >
                            {formattedValue}
                        </Typography>
                    </Box>
                </Box>
            </DialogContent>
            <DialogActions sx={{ p: 2, borderTop: 1, borderColor: 'divider' }}>
                <Button onClick={onClose} variant="outlined" sx={{ fontWeight: 700 }}>Close</Button>
            </DialogActions>
        </Dialog>
    );
};
