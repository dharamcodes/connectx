import React from 'react';
import {
    Card, CardContent, Stack, Typography, Box, Tabs, Tab,
    TextField, IconButton, Button, Alert, CircularProgress, useTheme, alpha,
    Dialog, DialogTitle, DialogContent, DialogActions,
    Snackbar, Slide, SlideProps
} from '@mui/material';
import {
    AddRounded as AddIcon,
    SendRounded as SendIcon,
    ClearRounded as ClearIcon,
    TextFieldsRounded as StringIcon,
    CodeRounded as JsonIcon,
    MemoryRounded as BinaryIcon,
    FullscreenRounded as ExpandIcon,
    CheckRounded as ApplyIcon
} from '@mui/icons-material';
import Editor from 'react-simple-code-editor';
import Prism from 'prismjs';
import 'prismjs/components/prism-json';

import { Header } from '../types';

// Custom theme-aware syntax highlighting
const getJsonEditorSx = (mode: 'light' | 'dark') => ({
    flex: 1,
    overflow: 'auto',
    p: 1.5,
    fontFamily: '"Fira code", "Fira Mono", monospace',
    fontSize: 13,
    '& .token.property, & .token.key, & .token.attr-name': {
        color: mode === 'dark' ? '#c397e8' : '#813da3',
    },
    '& .token.string': {
        color: mode === 'dark' ? '#a5e075' : '#1a5e1a',
    },
    '& .token.number, & .token.boolean, & .token.null': {
        color: mode === 'dark' ? '#ff9e64' : '#1c00cf',
    },
    '& textarea, & pre': {
        color: mode === 'dark' ? '#f0f0f0' : '#1c1c1c',
        outline: 'none !important',
    }
});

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
    publishMode: 'once' | 'loop' | 'interval';
    onPublishModeChange: (val: 'once' | 'loop' | 'interval') => void;
    intervalValue: number;
    onIntervalValueChange: (val: number) => void;
    intervalUnit: 'ms' | 's' | 'm' | 'h' | 'd';
    onIntervalUnitChange: (val: 'ms' | 's' | 'm' | 'h' | 'd') => void;
    isPublishingLoop: boolean;
    onTogglePublishLoop: () => void;
    onSend: (e?: React.MouseEvent<HTMLButtonElement>) => void;
    sending: boolean;
    feedback: { type: 'success' | 'error'; text: string } | null;
    onClearFeedback: () => void;
}

const SlideTransition = (props: SlideProps) => <Slide {...props} direction="left" />;

export const ProduceMessageInput: React.FC<ProduceMessageInputProps> = ({
    formatIndex, onFormatChange, msgKey, onKeyChange, msgValue, onValueChange,
    headers, onAddHeader, onRemoveHeader, onUpdateHeader,
    publishMode, onPublishModeChange, intervalValue, onIntervalValueChange,
    intervalUnit, onIntervalUnitChange, isPublishingLoop, onTogglePublishLoop,
    onSend, sending, feedback, onClearFeedback
}) => {
    const theme = useTheme();
    const [isFullEditOpen, setIsFullEditOpen] = React.useState(false);
    const [tempValue, setTempValue] = React.useState(msgValue);

    const handleOpenFullEdit = () => {
        setTempValue(msgValue);
        setIsFullEditOpen(true);
    };

    const handleApplyFullEdit = () => {
        onValueChange(tempValue);
        setIsFullEditOpen(false);
    };

    return (
        <Card variant="outlined" sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, borderRadius: 2 }}>
            <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, p: 2, '&:last-child': { pb: 2 } }}>
                <Stack spacing={2} sx={{ flex: 1, minHeight: 0, overflow: 'auto', pr: 1, pt: 1.5 }}>
                    <TextField
                        fullWidth
                        label="MESSAGE KEY (OPTIONAL)"
                        value={msgKey}
                        onChange={(e) => onKeyChange(e.target.value)}
                        disabled={isPublishingLoop}
                        size="small"
                        placeholder="e.g. key_001"
                        InputLabelProps={{ shrink: true }}
                        sx={{
                            '& .MuiInputBase-root': {
                                height: 44,
                                borderRadius: 1.5,
                                fontSize: '0.9rem',
                                bgcolor: 'action.hover',
                            },
                            '& .MuiInputLabel-root': {
                                bgcolor: 'background.paper',
                                px: 0.5,
                                zIndex: 1
                            },
                        }}
                    />

                    <Box sx={{ flexShrink: 0 }}>
                        <Tabs
                            value={formatIndex}
                            onChange={(_, v) => onFormatChange(v)}
                            sx={{ minHeight: 40, borderBottom: '1px solid', borderColor: 'divider', mb: 2 }}
                        >
                            <Tab label="STRING" icon={<StringIcon sx={{ fontSize: 14 }} />} iconPosition="start" disabled={isPublishingLoop} sx={{ minHeight: 40, fontSize: '0.75rem', fontWeight: 700 }} />
                            <Tab label="JSON" icon={<JsonIcon sx={{ fontSize: 14 }} />} iconPosition="start" disabled={isPublishingLoop} sx={{ minHeight: 40, fontSize: '0.75rem', fontWeight: 700 }} />
                            <Tab label="BINARY" icon={<BinaryIcon sx={{ fontSize: 14 }} />} iconPosition="start" disabled={isPublishingLoop} sx={{ minHeight: 40, fontSize: '0.75rem', fontWeight: 700 }} />
                        </Tabs>

                        <Box sx={{
                            height: 200,
                            borderRadius: 1.5,
                            border: '1px solid',
                            borderColor: alpha(theme.palette.divider, 0.8),
                            overflow: 'hidden',
                            display: 'flex',
                            flexDirection: 'column',
                            bgcolor: theme.palette.mode === 'dark' ? alpha('#000', 0.1) : '#fff'
                        }}>
                            <Box sx={{ bgcolor: 'action.hover', px: 1.5, py: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid', borderColor: 'divider' }}>
                                <Typography variant="caption" sx={{ fontWeight: 700, opacity: 0.7, textTransform: 'uppercase' }}>Editor</Typography>
                                <Stack direction="row" spacing={0.5}>
                                    {formatIndex === 1 && (
                                        <Button
                                            size="small"
                                            disabled={isPublishingLoop}
                                            onClick={() => {
                                                try {
                                                    const formatted = JSON.stringify(JSON.parse(msgValue), null, 4);
                                                    onValueChange(formatted);
                                                } catch (e) { }
                                            }}
                                            sx={{ fontSize: '0.65rem', py: 0.25, fontWeight: 700, minWidth: 0, px: 1 }}
                                        >
                                            FORMAT
                                        </Button>
                                    )}
                                    <IconButton size="small" onClick={handleOpenFullEdit} sx={{ p: 0.25 }}>
                                        <ExpandIcon sx={{ fontSize: 18 }} />
                                    </IconButton>
                                </Stack>
                            </Box>
                            <Box sx={getJsonEditorSx(theme.palette.mode as 'light' | 'dark')}>
                                <Editor
                                    value={msgValue}
                                    onValueChange={onValueChange}
                                    highlight={(code: string) => formatIndex === 1 ? Prism.highlight(code, Prism.languages.json, 'json') : code}
                                    padding={12}
                                    readOnly={isPublishingLoop}
                                    style={{
                                        fontFamily: '"Fira code", monospace',
                                        fontSize: '13px',
                                        minHeight: '100%',
                                        pointerEvents: isPublishingLoop ? 'none' : 'auto',
                                        opacity: isPublishingLoop ? 0.6 : 1
                                    }}
                                    placeholder={formatIndex === 1 ? '{"key": "value"}' : 'Enter message value...'}
                                />
                            </Box>
                        </Box>
                    </Box>

                    <Box sx={{ mt: 1 }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                            <Typography variant="caption" sx={{ fontWeight: 800, opacity: 0.6, letterSpacing: '0.05em' }}>HEADERS</Typography>
                            <Button
                                variant="outlined"
                                startIcon={<AddIcon />}
                                size="small"
                                onClick={onAddHeader}
                                disabled={isPublishingLoop}
                                sx={{ borderRadius: 1.5, py: 0.25, fontSize: '0.65rem', fontWeight: 800 }}
                            >
                                NEW HEADER
                            </Button>
                        </Stack>
                        <Stack spacing={1} sx={{ maxHeight: 150, overflowY: 'auto', pr: 0.5 }}>
                            {headers.map((h, i) => (
                                <Stack key={i} direction="row" spacing={1} alignItems="center">
                                    <TextField
                                        placeholder="Header Key"
                                        size="small"
                                        value={h.key}
                                        onChange={(e) => onUpdateHeader(i, 'key', e.target.value)}
                                        disabled={isPublishingLoop}
                                        sx={{
                                            flex: 1,
                                            '& .MuiInputBase-root': { height: 36, borderRadius: 1.5, fontSize: '0.8rem' }
                                        }}
                                    />
                                    <TextField
                                        placeholder="Value"
                                        size="small"
                                        value={h.value}
                                        onChange={(e) => onUpdateHeader(i, 'value', e.target.value)}
                                        disabled={isPublishingLoop}
                                        sx={{
                                            flex: 1,
                                            '& .MuiInputBase-root': { height: 36, borderRadius: 1.5, fontSize: '0.8rem' }
                                        }}
                                    />
                                    <IconButton size="small" color="error" onClick={() => onRemoveHeader(i)} disabled={isPublishingLoop} sx={{ p: 0.5 }}>
                                        <ClearIcon sx={{ fontSize: 16 }} />
                                    </IconButton>
                                </Stack>
                            ))}
                            {headers.length === 0 && (
                                <Typography variant="caption" sx={{ opacity: 0.4, textAlign: 'center', py: 1 }}>No headers provided</Typography>
                            )}
                        </Stack>
                    </Box>
                </Stack>

                <Box sx={{ mt: 3, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                    <Stack spacing={2}>
                        <Stack direction="row" spacing={2} alignItems="center">
                            <Box sx={{ flex: 1 }}>
                                <Typography variant="caption" sx={{ fontWeight: 800, opacity: 0.6, display: 'block', mb: 1 }}>DELIVERY BEHAVIOR</Typography>
                                <Box sx={{ display: 'flex', gap: 1 }}>
                                    {(['once', 'interval', 'loop'] as const).map((mode) => (
                                        <Button
                                            key={mode}
                                            variant={publishMode === mode ? 'contained' : 'outlined'}
                                            size="small"
                                            onClick={() => onPublishModeChange(mode)}
                                            disabled={isPublishingLoop}
                                            sx={{
                                                flex: 1,
                                                borderRadius: 1.5,
                                                fontSize: '0.65rem',
                                                fontWeight: 800,
                                                boxShadow: 'none',
                                                height: 32,
                                                '&:hover': { boxShadow: 'none' }
                                            }}
                                        >
                                            {mode.toUpperCase()}
                                        </Button>
                                    ))}
                                </Box>
                            </Box>
                        </Stack>

                        {publishMode === 'interval' && (
                            <Box sx={{ bgcolor: 'action.hover', p: 1.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                                <Stack direction="row" spacing={2} alignItems="center">
                                    <TextField
                                        type="number"
                                        size="small"
                                        label="RATE"
                                        value={intervalValue}
                                        disabled={isPublishingLoop}
                                        onChange={(e) => onIntervalValueChange(Math.max(1, parseInt(e.target.value) || 0))}
                                        sx={{ width: 100, '& .MuiInputBase-root': { height: 40, borderRadius: 1.5 } }}
                                    />
                                    <Box sx={{ display: 'flex', gap: 0.5, flex: 1 }}>
                                        {(['ms', 's', 'm', 'h'] as const).map((u) => (
                                            <Button
                                                key={u}
                                                size="small"
                                                variant={intervalUnit === u ? 'contained' : 'outlined'}
                                                disabled={isPublishingLoop}
                                                onClick={() => onIntervalUnitChange(u)}
                                                sx={{
                                                    minWidth: 40,
                                                    height: 32,
                                                    borderRadius: 1.5,
                                                    fontSize: '0.7rem',
                                                    fontWeight: 800,
                                                    boxShadow: 'none',
                                                }}
                                            >
                                                {u.toUpperCase()}
                                            </Button>
                                        ))}
                                    </Box>
                                </Stack>
                            </Box>
                        )}

                        <Button
                            variant="contained"
                            fullWidth
                            color={isPublishingLoop ? 'error' : 'primary'}
                            size="large"
                            onClick={publishMode === 'once' ? (e) => onSend(e) : onTogglePublishLoop}
                            disabled={sending || !msgValue.trim()}
                            startIcon={sending ? <CircularProgress size={18} color="inherit" /> : (isPublishingLoop ? <ClearIcon /> : <SendIcon />)}
                            sx={{
                                height: 52,
                                borderRadius: 2,
                                fontWeight: 900,
                                fontSize: '0.9rem',
                                boxShadow: theme.palette.mode === 'dark' ? '0 8px 32px rgba(139, 92, 246, 0.3)' : '0 8px 24px rgba(37, 99, 235, 0.2)',
                                '&:hover': { boxShadow: 'none' }
                            }}
                        >
                            {sending ? 'SENDING...' : (
                                isPublishingLoop ? 'STOP PUBLISHING' :
                                    (publishMode === 'once' ? 'PRODUCE MESSAGE' : 'START CONTINUOUS DELIVERY')
                            )}
                        </Button>
                    </Stack>
                </Box>
            </CardContent>

            <Snackbar
                open={!!feedback}
                autoHideDuration={4000}
                onClose={onClearFeedback}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                TransitionComponent={SlideTransition}
            >
                {feedback ? (
                    <Alert onClose={onClearFeedback} severity={feedback.type} variant="filled" sx={{ borderRadius: 2, fontWeight: 700 }}>
                        {feedback.text}
                    </Alert>
                ) : undefined}
            </Snackbar>

            <Dialog open={isFullEditOpen} onClose={() => setIsFullEditOpen(false)} maxWidth="md" fullWidth PaperProps={{ sx: { height: '80vh', borderRadius: 3 } }}>
                <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 2.5 }}>
                    <Typography variant="h6" sx={{ fontWeight: 900, fontSize: '1.1rem' }}>Expanded Payload Editor</Typography>
                    <IconButton onClick={() => setIsFullEditOpen(false)}>
                        <ClearIcon />
                    </IconButton>
                </DialogTitle>
                <DialogContent sx={{ p: 0, borderTop: '1px solid', borderColor: 'divider', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                    <Box sx={getJsonEditorSx(theme.palette.mode as 'light' | 'dark')}>
                        <Editor
                            value={tempValue}
                            onValueChange={setTempValue}
                            highlight={(code: string) => Prism.highlight(code, Prism.languages.json, 'json')}
                            padding={20}
                            style={{ fontFamily: '"Fira code", monospace', fontSize: '14px', minHeight: '100%' }}
                        />
                    </Box>
                </DialogContent>
                <DialogActions sx={{ p: 2.5, gap: 1.5 }}>
                    <Button variant="outlined" onClick={() => { try { setTempValue(JSON.stringify(JSON.parse(tempValue), null, 4)); } catch (e) { } }} sx={{ borderRadius: 1.5 }}>FORMAT JSON</Button>
                    <Box sx={{ flex: 1 }} />
                    <Button onClick={() => setIsFullEditOpen(false)}>CANCEL</Button>
                    <Button variant="contained" startIcon={<ApplyIcon />} onClick={handleApplyFullEdit} sx={{ borderRadius: 1.5, px: 3, fontWeight: 800 }}>APPLY CHANGES</Button>
                </DialogActions>
            </Dialog>
        </Card>
    );
};
