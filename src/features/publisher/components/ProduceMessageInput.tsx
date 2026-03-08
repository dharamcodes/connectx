import React from 'react';
import {
    Card, CardContent, Stack, Typography, Box, Tabs, Tab,
    TextField, IconButton, Button, Alert, CircularProgress, useTheme, alpha,
    Dialog, DialogTitle, DialogContent, DialogActions, Tooltip,
    Snackbar, Slide, SlideProps
} from '@mui/material';
import {
    DataObjectRounded as DataObjectIcon,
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
import 'prismjs/components/prism-json';
// Custom theme-aware syntax highlighting
const getJsonEditorSx = (mode: 'light' | 'dark') => ({
    flex: 1,
    overflow: 'auto',
    p: 1,
    fontFamily: '"Fira code", "Fira Mono", monospace',
    fontSize: 13,
    '& .token.property, & .token.key, & .token.attr-name': {
        color: mode === 'dark' ? '#c07df7' : '#881391', // Purple/Pink
    },
    '& .token.string': {
        color: mode === 'dark' ? '#9ece6a' : '#1a5e1a', // Green
    },
    '& .token.number, & .token.boolean, & .token.null': {
        color: mode === 'dark' ? '#ff9e64' : '#1c00cf', // Orange/Blue
    },
    '& .token.operator, & .token.punctuation': {
        color: mode === 'dark' ? '#a9b1d6' : '#393a34', // Gray/Neutral
    },
    '& .token.comment': {
        color: mode === 'dark' ? '#565f89' : '#008000', // Dimmed Gray/Green
    },
    '& textarea, & pre': {
        color: mode === 'dark' ? '#cfd2d1' : '#1c1c1c',
        outline: 'none !important',
    }
});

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

    onSend: (e?: React.MouseEvent<HTMLButtonElement>) => void;
    sending: boolean;
    feedback: { type: 'success' | 'error'; text: string } | null;
    onClearFeedback: () => void;
}

const SlideTransition = (props: SlideProps) => <Slide {...props} direction="left" />;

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
        <Card sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, '&:last-child': { pb: 2 } }}>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5, flexShrink: 0 }}>
                    <DataObjectIcon sx={{ fontSize: 16, color: 'success.main' }} />
                    <Typography variant="caption" sx={{ fontWeight: 700, textTransform: 'uppercase', color: 'success.main', letterSpacing: '0.05em' }}>
                        PAYLOAD & HEADERS
                    </Typography>
                </Stack>

                <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 4, flexShrink: 0 }}>
                    <Tabs
                        value={formatIndex}
                        onChange={(_, v) => onFormatChange(v)}
                        sx={{ minHeight: 36 }}
                    >
                        <Tab label="STRING" icon={<StringIcon sx={{ fontSize: 14 }} />} iconPosition="start" disabled={isPublishingLoop} sx={{ minHeight: 36, fontSize: '0.75rem' }} />
                        <Tab label="JSON" icon={<JsonIcon sx={{ fontSize: 14 }} />} iconPosition="start" disabled={isPublishingLoop} sx={{ minHeight: 36, fontSize: '0.75rem' }} />
                        <Tab label="BINARY" icon={<BinaryIcon sx={{ fontSize: 14 }} />} iconPosition="start" disabled={isPublishingLoop} sx={{ minHeight: 36, fontSize: '0.75rem' }} />
                    </Tabs>
                </Box>

                <Stack spacing={2} sx={{ flex: 1, minHeight: 0, overflow: 'auto', pr: 0.5, pt: 1 }}>
                    <TextField
                        fullWidth
                        label="MESSAGE KEY (OPTIONAL)"
                        value={msgKey}
                        onChange={(e) => onKeyChange(e.target.value)}
                        disabled={isPublishingLoop}
                        placeholder="e.g. user_123"
                        autoComplete="off"
                        sx={{ '& .MuiInputBase-root': { minHeight: 52 }, flexShrink: 0 }}
                    />

                    <Box sx={{ height: 260, flexShrink: 0, display: 'flex', flexDirection: 'column' }}>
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
                                    <Stack direction="row" spacing={1} alignItems="center">
                                        <Typography variant="caption" fontWeight={700} color="text.secondary">MESSAGE VALUE (JSON)</Typography>
                                    </Stack>
                                    <Stack direction="row" spacing={1} alignItems="center">
                                        <Button
                                            size="small"
                                            disabled={isPublishingLoop}
                                            onClick={() => {
                                                try {
                                                    const formatted = JSON.stringify(JSON.parse(msgValue), null, 4);
                                                    onValueChange(formatted);
                                                } catch (e) { }
                                            }}
                                            sx={{ fontSize: '0.65rem', minWidth: 0, py: 0.25, fontWeight: 800 }}
                                        >
                                            FORMAT
                                        </Button>
                                        <Tooltip title="Expand Editor (Full Screen)">
                                            <IconButton
                                                size="small"
                                                onClick={handleOpenFullEdit}
                                                sx={{ color: 'primary.main', p: 0.25 }}
                                            >
                                                <ExpandIcon sx={{ fontSize: 18 }} />
                                            </IconButton>
                                        </Tooltip>
                                    </Stack>
                                </Stack>
                                <Box sx={{
                                    ...getJsonEditorSx(theme.palette.mode as 'light' | 'dark'),
                                    pointerEvents: isPublishingLoop ? 'none' : 'auto',
                                    opacity: isPublishingLoop ? 0.6 : 1
                                }}>
                                    <Editor
                                        value={msgValue}
                                        onValueChange={onValueChange}
                                        highlight={(code: string) => Prism.highlight(code, Prism.languages.json, 'json')}
                                        padding={10}
                                        readOnly={isPublishingLoop}
                                        style={{
                                            fontFamily: 'inherit',
                                            fontSize: 'inherit',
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
                                label="MESSAGE VALUE"
                                required
                                multiline
                                minRows={5}
                                maxRows={15}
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

                    <Box sx={{ flexGrow: 0, overflow: 'auto', maxHeight: 200, pr: 0.5 }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1, position: 'sticky', top: 0, bgcolor: 'background.paper', zIndex: 1 }}>
                            <Typography variant="caption" fontWeight={700} color="text.secondary">HEADERS</Typography>
                            <Button size="small" startIcon={<AddIcon />} onClick={onAddHeader} disabled={isPublishingLoop} sx={{ fontSize: '0.7rem' }}>ADD HEADER</Button>
                        </Stack>
                        <Stack spacing={1}>
                            {headers.map((h, i) => (
                                <Stack key={i} direction="row" spacing={1} alignItems="center">
                                    <TextField
                                        placeholder="KEY"
                                        size="small"
                                        value={h.key}
                                        onChange={(e) => onUpdateHeader(i, 'key', e.target.value)}
                                        disabled={isPublishingLoop}
                                        sx={{ flex: 1 }}
                                    />
                                    <TextField
                                        placeholder="VALUE"
                                        size="small"
                                        value={h.value}
                                        onChange={(e) => onUpdateHeader(i, 'value', e.target.value)}
                                        disabled={isPublishingLoop}
                                        sx={{ flex: 1 }}
                                    />
                                    <IconButton size="small" color="error" onClick={() => onRemoveHeader(i)} disabled={isPublishingLoop}>
                                        <ClearIcon sx={{ fontSize: 16 }} />
                                    </IconButton>
                                </Stack>
                            ))}
                        </Stack>
                    </Box>
                </Stack>

                <Snackbar
                    open={!!feedback}
                    autoHideDuration={4000}
                    onClose={onClearFeedback}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                    TransitionComponent={SlideTransition}
                    sx={{ mb: 2, mr: 2 }}
                >
                    {feedback ? (
                        <Alert
                            onClose={onClearFeedback}
                            severity={feedback.type}
                            variant="filled"
                            sx={{
                                width: '100%',
                                borderRadius: 1.5,
                                fontWeight: 600,
                                fontSize: '0.8rem',
                                boxShadow: theme.shadows[8]
                            }}
                        >
                            {feedback.text}
                        </Alert>
                    ) : undefined}
                </Snackbar>

                <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                    <TextField
                        select
                        size="small"
                        label="DELIVERY MODE"
                        value={publishMode}
                        onChange={(e) => onPublishModeChange(e.target.value as any)}
                        disabled={isPublishingLoop}
                        SelectProps={{ native: true }}
                        sx={{ minWidth: 140 }}
                    >
                        <option value="once">PUBLISH ONCE</option>
                        <option value="interval">FIXED INTERVAL</option>
                        <option value="keep">CONTINUOUS LOOP</option>
                    </TextField>

                    {publishMode === 'interval' && (
                        <>
                            <TextField
                                type="number"
                                size="small"
                                label="VALUE"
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
                        onClick={(e: React.MouseEvent<HTMLButtonElement>) => onSend(e)}
                        disabled={sending || !msgValue.trim()}
                        sx={{ mt: 2, height: 52, borderRadius: 1 }}
                    >
                        {sending ? 'SENDING PAYLOAD...' : 'PRODUCE MESSAGE'}
                    </Button>
                ) : (
                    <Button
                        variant="contained"
                        fullWidth
                        size="large"
                        color={isPublishingLoop ? "error" : "primary"}
                        onClick={onTogglePublishLoop}
                        disabled={!msgValue.trim()}
                        sx={{ mt: 2, height: 52, borderRadius: 1 }}
                    >
                        {isPublishingLoop
                            ? (publishMode === 'keep' ? 'STOP CONTINUOUS PUBLISHING' : 'STOP INTERVAL PUBLISHING')
                            : (publishMode === 'keep' ? 'START CONTINUOUS PUBLISHING' : 'START INTERVAL PUBLISHING')}
                    </Button>
                )}
            </CardContent>

            {/* Full Screen Editor Dialog */}
            <Dialog
                open={isFullEditOpen}
                onClose={() => setIsFullEditOpen(false)}
                maxWidth="md"
                fullWidth
                PaperProps={{
                    sx: { height: '60vh', borderRadius: 1 }
                }}
            >
                <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid', borderColor: 'divider' }}>
                    <Typography variant="h6" fontWeight={800} fontSize="0.9rem">EXPANDED PAYLOAD EDITOR (JSON)</Typography>
                    <IconButton size="small" onClick={() => setIsFullEditOpen(false)}>
                        <ClearIcon />
                    </IconButton>
                </DialogTitle>
                <DialogContent sx={{ p: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                    <Box sx={{
                        ...getJsonEditorSx(theme.palette.mode as 'light' | 'dark'),
                        p: 2,
                        bgcolor: theme.palette.mode === 'dark' ? '#0b0e14' : '#fafafa'
                    }}>
                        <Editor
                            value={tempValue}
                            onValueChange={setTempValue}
                            highlight={(code: string) => Prism.highlight(code, Prism.languages.json, 'json')}
                            padding={20}
                            style={{
                                fontFamily: 'inherit',
                                fontSize: 'inherit',
                                minHeight: '100%',
                            }}
                            placeholder='{"key": "value"}'
                        />
                    </Box>
                </DialogContent>
                <DialogActions sx={{ p: 2, borderTop: '1px solid', borderColor: 'divider', gap: 1 }}>
                    <Button
                        variant="outlined"
                        onClick={() => {
                            try {
                                const formatted = JSON.stringify(JSON.parse(tempValue), null, 4);
                                setTempValue(formatted);
                            } catch (e) { alert("Invalid JSON format"); }
                        }}
                        sx={{ borderRadius: 1 }}
                    >
                        FORMAT JSON
                    </Button>
                    <Box sx={{ flex: 1 }} />
                    <Button onClick={() => setIsFullEditOpen(false)} sx={{ borderRadius: 1 }}>CANCEL</Button>
                    <Button
                        variant="contained"
                        startIcon={<ApplyIcon />}
                        onClick={handleApplyFullEdit}
                        sx={{ borderRadius: 1, px: 3 }}
                    >
                        SET PAYLOAD
                    </Button>
                </DialogActions>
            </Dialog>
        </Card>
    );
};
