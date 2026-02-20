import React from 'react';
import {
    Card, CardContent, Stack, Typography, Box, Tabs, Tab,
    TextField, IconButton, Button, Alert, CircularProgress, alpha
} from '@mui/material';
import {
    DataObject as DataObjectIcon, Add as AddIcon,
    Send as SendIcon, Clear as ClearIcon, TextFields as StringIcon,
    Code as JsonIcon, Memory as BinaryIcon
} from '@mui/icons-material';
import { Header } from '../types';

interface ProduceMessageInputProps {
    formatIndex: number;
    onFormatChange: (val: number) => void;
    msgKey: string;
    onKeyChange: (val: string) => void;
    msgValue: string;
    onValueChange: (val: string) => void;
    headers: Header[];
    onAddHeader: () => void;
    onRemoveHeader: (idx: number) => void;
    onUpdateHeader: (idx: number, field: 'key' | 'value', val: string) => void;
    onSend: () => void;
    sending: boolean;
    feedback: { type: 'success' | 'error'; text: string } | null;
    onClearFeedback: () => void;
}

export const ProduceMessageInput: React.FC<ProduceMessageInputProps> = ({
    formatIndex,
    onFormatChange,
    msgKey,
    onKeyChange,
    msgValue,
    onValueChange,
    headers,
    onAddHeader,
    onRemoveHeader,
    onUpdateHeader,
    onSend,
    sending,
    feedback,
    onClearFeedback
}) => {
    return (
        <Card sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, '&:last-child': { pb: 2 } }}>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5, flexShrink: 0 }}>
                    <DataObjectIcon sx={{ fontSize: 16, color: 'success.main' }} />
                    <Typography variant="caption" sx={{ fontWeight: 700, textTransform: 'uppercase', color: 'success.main', letterSpacing: '0.05em' }}>
                        Payload & Headers
                    </Typography>
                </Stack>

                <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 4, flexShrink: 0 }}>
                    <Tabs value={formatIndex} onChange={(_, v) => onFormatChange(v)} sx={{ minHeight: 36 }}>
                        <Tab label="String" icon={<StringIcon sx={{ fontSize: 14 }} />} iconPosition="start" sx={{ minHeight: 36, fontSize: '0.75rem' }} />
                        <Tab label="JSON" icon={<JsonIcon sx={{ fontSize: 14 }} />} iconPosition="start" sx={{ minHeight: 36, fontSize: '0.75rem' }} />
                        <Tab label="Binary" icon={<BinaryIcon sx={{ fontSize: 14 }} />} iconPosition="start" sx={{ minHeight: 36, fontSize: '0.75rem' }} />
                    </Tabs>
                </Box>

                <Stack spacing={2} sx={{ flex: 1, minHeight: 0, overflow: { xs: 'visible', sm: 'auto' }, pr: 0.5, pt: 1 }}>
                    <TextField
                        fullWidth
                        label="Message Key (optional)"
                        value={msgKey}
                        onChange={(e) => onKeyChange(e.target.value)}
                        placeholder="e.g. user_123"
                        autoComplete="off"
                        sx={{ '& .MuiInputBase-root': { minHeight: 52 } }}
                    />

                    <Box sx={{ flex: '0 0 40%', minHeight: 150, display: 'flex', flexDirection: 'column' }}>
                        <TextField
                            fullWidth
                            label="Message Value"
                            required
                            multiline
                            minRows={5}
                            maxRows={10}
                            value={msgValue}
                            onChange={(e) => onValueChange(e.target.value)}
                            placeholder={
                                formatIndex === 0 ? 'Hello World' :
                                    formatIndex === 1 ? '{"id": 1, "action": "login", "user": "john"}' :
                                        '48656c6c6f20576f726c64'
                            }
                            error={formatIndex === 1 && msgValue.length > 0 && (() => { try { JSON.parse(msgValue); return false; } catch { return true; } })()}
                            helperText={formatIndex === 1 && msgValue.length > 0 && (() => { try { JSON.parse(msgValue); return ""; } catch { return "Invalid JSON format"; } })()}
                            sx={{ flex: 1, '& .MuiInputBase-root': { height: '100%', alignItems: 'flex-start' }, '& .MuiInputBase-input': { overflow: 'auto' } }}
                        />
                    </Box>

                    <Box>
                        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                            <Typography variant="caption" fontWeight={700} color="text.secondary">HEADERS</Typography>
                            <Button size="small" startIcon={<AddIcon />} onClick={onAddHeader} sx={{ fontSize: '0.7rem' }}>Add Header</Button>
                        </Stack>
                        <Stack spacing={1}>
                            {headers.map((h, i) => (
                                <Stack key={i} direction="row" spacing={1} alignItems="center">
                                    <TextField
                                        placeholder="Key"
                                        value={h.key}
                                        onChange={(e) => onUpdateHeader(i, 'key', e.target.value)}
                                        sx={{ flex: 1, '& .MuiInputBase-root': { minHeight: 48 } }}
                                    />
                                    <TextField
                                        placeholder="Value"
                                        value={h.value}
                                        onChange={(e) => onUpdateHeader(i, 'value', e.target.value)}
                                        sx={{ flex: 1, '& .MuiInputBase-root': { minHeight: 48 } }}
                                    />
                                    <IconButton size="small" color="error" onClick={() => onRemoveHeader(i)}>
                                        <ClearIcon sx={{ fontSize: 16 }} />
                                    </IconButton>
                                </Stack>
                            ))}
                        </Stack>
                    </Box>
                </Stack>

                {feedback && (
                    <Alert
                        severity={feedback.type}
                        onClose={onClearFeedback}
                        sx={{ mt: 2, fontSize: '0.75rem', py: 0, '& .MuiAlert-message': { wordBreak: 'break-all' } }}
                    >
                        {feedback.text}
                    </Alert>
                )}

                <Button
                    variant="contained"
                    fullWidth
                    size="large"
                    startIcon={sending ? <CircularProgress size={18} color="inherit" /> : <SendIcon />}
                    onClick={onSend}
                    disabled={sending || !msgValue.trim()}
                    sx={{
                        mt: 2,
                        fontWeight: 800,
                        height: 52,
                        background: (theme) => `linear-gradient(45deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.light} 100%)`,
                        boxShadow: (theme) => `0 4px 14px 0 ${alpha(theme.palette.primary.main, 0.39)}`,
                    }}
                >
                    {sending ? 'Sending Payload...' : 'Produce Message'}
                </Button>
            </CardContent>
        </Card>
    );
};
