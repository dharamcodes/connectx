import React from 'react';
import {
    Card, CardContent, Stack, Typography, Box, Tabs, Tab,
    TextField, IconButton, Button, Alert, CircularProgress, alpha
} from '@mui/material';
import { DataObjectRounded as DataObjectIcon, AddRounded as AddIcon, SendRounded as SendIcon, ClearRounded as ClearIcon, TextFieldsRounded as StringIcon, CodeRounded as JsonIcon, MemoryRounded as BinaryIcon } from '@mui/icons-material';
import Editor from 'react-simple-code-editor';
import Prism from 'prismjs';
import 'prismjs/components/prism-json';
import 'prismjs/themes/prism-tomorrow.css';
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
                        {formatIndex === 1 ? (
                            <Box sx={{
                                flex: 1,
                                display: 'flex',
                                flexDirection: 'column',
                                position: 'relative',
                                borderRadius: 1,
                                border: (theme) => `1px solid ${(() => { try { JSON.parse(msgValue || "{}"); return theme.palette.divider; } catch { return theme.palette.error.main; } })()}`,
                                bgcolor: 'background.paper',
                                overflow: 'hidden',
                                '&:hover': {
                                    borderColor: 'primary.main',
                                }
                            }}>
                                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ bgcolor: 'action.hover', px: 1.5, py: 0.75, borderBottom: '1px solid', borderColor: 'divider' }}>
                                    <Typography variant="caption" fontWeight={700} color="text.secondary">Message Value (JSON)</Typography>
                                    <Button
                                        size="small"
                                        onClick={() => {
                                            try {
                                                const formatted = JSON.stringify(JSON.parse(msgValue), null, 4);
                                                onValueChange(formatted);
                                            } catch (e) { }
                                        }}
                                        sx={{ fontSize: '0.65rem', minWidth: 0, py: 0.25 }}
                                    >
                                        Format
                                    </Button>
                                </Stack>
                                <Box sx={{ flex: 1, overflow: 'auto', p: 1 }}>
                                    <Editor
                                        value={msgValue}
                                        onValueChange={onValueChange}
                                        highlight={(code: string) => Prism.highlight(code, Prism.languages.json, 'json')}
                                        padding={10}
                                        style={{
                                            fontFamily: '"Fira code", "Fira Mono", monospace',
                                            fontSize: 13,
                                            minHeight: '100%',
                                        }}
                                        placeholder='{"key": "value"}'
                                    />
                                </Box>
                                {msgValue.length > 0 && (() => { try { JSON.parse(msgValue); return null; } catch { return <Typography color="error" variant="caption" sx={{ px: 1, pb: 1 }}>Invalid JSON format</Typography>; } })()}
                            </Box>
                        ) : (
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
                                    formatIndex === 0 ? 'Hello World' : '48656c6c6f20576f726c64'
                                }
                                sx={{ flex: 1, '& .MuiInputBase-root': { height: '100%', alignItems: 'flex-start' }, '& .MuiInputBase-input': { overflow: 'auto' } }}
                            />
                        )}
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
