import React from 'react';
import {
    Card, CardContent, Stack, Typography, Box, Tabs, Tab,
    TextField, IconButton, Button, Alert, CircularProgress, useTheme, alpha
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
    publishMode: 'once' | 'keep' | 'interval';
    onPublishModeChange: (val: 'once' | 'keep' | 'interval') => void;
    intervalValue: number;
    onIntervalValueChange: (val: number) => void;
    intervalUnit: 'ms' | 's' | 'm' | 'h' | 'd';
    onIntervalUnitChange: (val: 'ms' | 's' | 'm' | 'h' | 'd') => void;
    isPublishingLoop: boolean;
    onTogglePublishLoop: () => void;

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

    publishMode,
    onPublishModeChange,
    intervalValue,
    onIntervalValueChange,
    intervalUnit,
    onIntervalUnitChange,
    isPublishingLoop,
    onTogglePublishLoop,

    onSend,
    sending,
    feedback,
    onClearFeedback
}) => {
    const theme = useTheme();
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
                    <Tabs
                        value={formatIndex}
                        onChange={(_, v) => onFormatChange(v)}
                        sx={{ minHeight: 36 }}
                    >
                        <Tab label="String" icon={<StringIcon sx={{ fontSize: 14 }} />} iconPosition="start" disabled={isPublishingLoop} sx={{ minHeight: 36, fontSize: '0.75rem' }} />
                        <Tab label="JSON" icon={<JsonIcon sx={{ fontSize: 14 }} />} iconPosition="start" disabled={isPublishingLoop} sx={{ minHeight: 36, fontSize: '0.75rem' }} />
                        <Tab label="Binary" icon={<BinaryIcon sx={{ fontSize: 14 }} />} iconPosition="start" disabled={isPublishingLoop} sx={{ minHeight: 36, fontSize: '0.75rem' }} />
                    </Tabs>
                </Box>

                <Stack spacing={2} sx={{ flex: 1, minHeight: 0, overflow: { xs: 'visible', sm: 'auto' }, pr: 0.5, pt: 1 }}>
                    <TextField
                        fullWidth
                        label="Message Key (optional)"
                        value={msgKey}
                        onChange={(e) => onKeyChange(e.target.value)}
                        disabled={isPublishingLoop}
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
                                        disabled={isPublishingLoop}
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
                                <Box sx={{ flex: 1, overflow: 'auto', p: 1, pointerEvents: isPublishingLoop ? 'none' : 'auto', opacity: isPublishingLoop ? 0.6 : 1 }}>
                                    <Editor
                                        value={msgValue}
                                        onValueChange={onValueChange}
                                        highlight={(code: string) => Prism.highlight(code, Prism.languages.json, 'json')}
                                        padding={10}
                                        readOnly={isPublishingLoop}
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
                                disabled={isPublishingLoop}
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
                            <Button size="small" startIcon={<AddIcon />} onClick={onAddHeader} disabled={isPublishingLoop} sx={{ fontSize: '0.7rem' }}>Add Header</Button>
                        </Stack>
                        <Stack spacing={1}>
                            {headers.map((h, i) => (
                                <Stack key={i} direction="row" spacing={1} alignItems="center">
                                    <TextField
                                        placeholder="Key"
                                        value={h.key}
                                        onChange={(e) => onUpdateHeader(i, 'key', e.target.value)}
                                        disabled={isPublishingLoop}
                                        sx={{ flex: 1, '& .MuiInputBase-root': { minHeight: 48 } }}
                                    />
                                    <TextField
                                        placeholder="Value"
                                        value={h.value}
                                        onChange={(e) => onUpdateHeader(i, 'value', e.target.value)}
                                        disabled={isPublishingLoop}
                                        sx={{ flex: 1, '& .MuiInputBase-root': { minHeight: 48 } }}
                                    />
                                    <IconButton size="small" color="error" onClick={() => onRemoveHeader(i)} disabled={isPublishingLoop}>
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

                <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                    <TextField
                        select
                        size="small"
                        label="Delivery Mode"
                        value={publishMode}
                        onChange={(e) => onPublishModeChange(e.target.value as any)}
                        disabled={isPublishingLoop}
                        SelectProps={{ native: true }}
                        sx={{ minWidth: 140 }}
                    >
                        <option value="once">Publish Once</option>
                        <option value="interval">Fixed Interval</option>
                        <option value="keep">Continuous Loop</option>
                    </TextField>

                    {publishMode === 'interval' && (
                        <>
                            <TextField
                                type="number"
                                size="small"
                                label="Value"
                                value={intervalValue}
                                disabled={isPublishingLoop}
                                onChange={(e) => onIntervalValueChange(Math.max(1, parseInt(e.target.value) || 0))}
                                sx={{ width: 80 }}
                            />
                            <Stack direction="row" spacing={0.5}>
                                {(['ms', 's', 'm', 'h'] as const).map((u) => (
                                    <IconButton
                                        key={u}
                                        size="small"
                                        disabled={isPublishingLoop}
                                        onClick={() => onIntervalUnitChange(u)}
                                        sx={{
                                            width: 32,
                                            height: 32,
                                            fontSize: '0.65rem',
                                            fontWeight: 800,
                                            border: '1px solid',
                                            borderColor: intervalUnit === u ? 'primary.main' : 'divider',
                                            bgcolor: intervalUnit === u ? alpha(theme.palette.primary.main, 0.1) : 'transparent',
                                            color: intervalUnit === u ? 'primary.main' : 'text.secondary',
                                            '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.05) }
                                        }}
                                    >
                                        {u.toUpperCase()}
                                    </IconButton>
                                ))}
                            </Stack>
                        </>
                    )}
                </Box>

                {publishMode === 'once' ? (
                    <Button
                        variant="contained"
                        fullWidth
                        size="large"
                        startIcon={sending ? <CircularProgress size={18} color="inherit" /> : <SendIcon />}
                        onClick={onSend}
                        disabled={sending || !msgValue.trim()}
                        sx={{ mt: 2, height: 52, borderRadius: 2 }}
                    >
                        {sending ? 'Sending Payload...' : 'Produce Message'}
                    </Button>
                ) : (
                    <Button
                        variant="contained"
                        fullWidth
                        size="large"
                        color={isPublishingLoop ? "error" : "primary"}
                        onClick={onTogglePublishLoop}
                        disabled={!msgValue.trim()}
                        sx={{ mt: 2, height: 52, borderRadius: 2 }}
                    >
                        {isPublishingLoop
                            ? (publishMode === 'keep' ? 'Stop Continuous Publishing' : 'Stop Interval Publishing')
                            : (publishMode === 'keep' ? 'Start Continuous Publishing' : 'Start Interval Publishing')}
                    </Button>
                )}
            </CardContent>
        </Card>
    );
};
