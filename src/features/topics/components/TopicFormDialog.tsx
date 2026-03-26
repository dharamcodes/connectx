import React from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography,
    Box,
    Tabs,
    Tab,
    Grid,
    TextField,
    Stack,
    Divider,
    IconButton,
    CircularProgress,
    alpha,
    Chip,
    Tooltip,
    InputAdornment,
    useTheme
} from '@mui/material';
import {
    AddRounded as AddIcon,
    SaveRounded as SaveIcon,
    SettingsRounded as SettingsIcon,
    TimerRounded as TimerIcon,
    SpeedRounded as SpeedIcon,
    SecurityRounded as SecurityIcon,
    DeleteRounded as DeleteIcon,
    TopicRounded as TopicIcon,
    CloseRounded as CloseIcon,
    InfoOutlined as InfoIcon,
    DataObjectRounded as KeyIcon,
    ContentCopyRounded as ValueIcon
} from '@mui/icons-material';
import { CONFIG_GROUPS, Topic } from '../types';

interface TopicFormDialogProps {
    open: boolean;
    isEdit: boolean;
    onClose: () => void;
    onSubmit: () => void;
    selectedTopic: Topic | null;
    formTab: number;
    onTabChange: (tab: number) => void;
    topicName: string;
    onTopicNameChange: (val: string) => void;
    partitions: number | string;
    onPartitionsChange: (val: number) => void;
    replicationFactor: number | string;
    onReplicationFactorChange: (val: number) => void;
    customConfigs: Record<string, string>;
    onConfigChange: (key: string, value: string) => void;
    onRemoveConfig: (key: string) => void;
    saving: boolean;
    fetchingConfigs: boolean;
    newConfigKey: string;
    onNewConfigKeyChange: (val: string) => void;
    newConfigValue: string;
    onNewConfigValueChange: (val: string) => void;
    onAddAdvancedConfig: () => void;
}

const TAB_ICONS = [
    <SettingsIcon sx={{ fontSize: 16 }} />,
    <TimerIcon sx={{ fontSize: 16 }} />,
    <SpeedIcon sx={{ fontSize: 16 }} />,
    <SecurityIcon sx={{ fontSize: 16 }} />,
];

const TAB_LABELS = ['General', 'Retention', 'Performance', 'Advanced'];

export const TopicFormDialog: React.FC<TopicFormDialogProps> = ({
    open,
    isEdit,
    onClose,
    onSubmit,
    selectedTopic,
    formTab,
    onTabChange,
    topicName,
    onTopicNameChange,
    partitions,
    onPartitionsChange,
    replicationFactor,
    onReplicationFactorChange,
    customConfigs,
    onConfigChange,
    onRemoveConfig,
    saving,
    fetchingConfigs,
    newConfigKey,
    onNewConfigKeyChange,
    newConfigValue,
    onNewConfigValueChange,
    onAddAdvancedConfig
}) => {
    const theme = useTheme();
    const advancedConfigs = Object.entries(customConfigs).filter(([k]) =>
        ![...CONFIG_GROUPS.general, ...CONFIG_GROUPS.retention, ...CONFIG_GROUPS.performance].some(c => c.key === k)
    );

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="md"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: 3,
                    overflow: 'hidden',
                    bgcolor: 'background.paper',
                    backgroundImage: 'none',
                }
            }}
        >
            {/* ── Header ── */}
            <DialogTitle
                sx={{
                    px: 3, py: 2,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                    bgcolor: alpha(theme.palette.primary.main, 0.03),
                }}
            >
                <Stack direction="row" spacing={1.5} alignItems="center">
                    <Box sx={{
                        p: 0.75, borderRadius: 1.5,
                        bgcolor: alpha(theme.palette.primary.main, 0.1),
                        color: 'primary.main',
                        display: 'flex',
                    }}>
                        <TopicIcon sx={{ fontSize: 20 }} />
                    </Box>
                    <Box>
                        <Typography variant="subtitle1" sx={{
                            fontWeight: 900,
                            letterSpacing: '0.02em',
                            fontSize: '0.95rem',
                            lineHeight: 1.2,
                        }}>
                            {isEdit ? 'Edit Topic' : 'Create New Topic'}
                        </Typography>
                        {isEdit && selectedTopic && (
                            <Typography variant="caption" sx={{
                                color: 'text.secondary',
                                fontFamily: 'monospace',
                                fontSize: '0.7rem',
                            }}>
                                {selectedTopic.name}
                            </Typography>
                        )}
                    </Box>
                </Stack>
                <IconButton onClick={onClose} size="small" sx={{
                    border: '1px solid',
                    borderColor: alpha(theme.palette.divider, 0.15),
                    borderRadius: 1.5,
                    '&:hover': {
                        bgcolor: alpha(theme.palette.error.main, 0.08),
                        borderColor: alpha(theme.palette.error.main, 0.3),
                    }
                }}>
                    <CloseIcon sx={{ fontSize: 18 }} />
                </IconButton>
            </DialogTitle>

            {/* ── Content ── */}
            <DialogContent sx={{ p: 0 }}>
                {fetchingConfigs && isEdit ? (
                    <Box sx={{ py: 10, textAlign: 'center' }}>
                        <CircularProgress size={32} />
                        <Typography variant="caption" sx={{ display: 'block', mt: 2, color: 'text.secondary' }}>
                            Loading configuration…
                        </Typography>
                    </Box>
                ) : (
                    <>
                        {/* Tabs */}
                        <Box sx={{
                            borderBottom: '1px solid',
                            borderColor: 'divider',
                            bgcolor: alpha(theme.palette.background.default, 0.4),
                            px: 2,
                        }}>
                            <Tabs
                                value={formTab}
                                onChange={(_, v) => onTabChange(v)}
                                sx={{
                                    minHeight: 44,
                                    '& .MuiTab-root': {
                                        minHeight: 44,
                                        py: 0,
                                        fontSize: '0.75rem',
                                        fontWeight: 700,
                                        letterSpacing: '0.03em',
                                        textTransform: 'uppercase',
                                    }
                                }}
                            >
                                {TAB_LABELS.map((label, i) => (
                                    <Tab
                                        key={label}
                                        icon={TAB_ICONS[i]}
                                        label={label}
                                        iconPosition="start"
                                    />
                                ))}
                            </Tabs>
                        </Box>

                        {/* Tab Content */}
                        <Box sx={{ p: 3 }}>
                            {/* ── GENERAL TAB ── */}
                            {formTab === 0 && (
                                <Stack spacing={3}>
                                    {/* Topic Name — full width, prominent */}
                                    <TextField
                                        label="Topic Name"
                                        fullWidth
                                        value={topicName}
                                        onChange={(e) => onTopicNameChange(e.target.value)}
                                        disabled={isEdit}
                                        autoFocus={!isEdit}
                                        placeholder="e.g. user-events-v1"
                                        helperText={isEdit ? 'Topic name cannot be changed after creation' : 'Use lowercase letters, numbers, dots, hyphens, and underscores'}
                                        InputProps={{
                                            startAdornment: (
                                                <InputAdornment position="start">
                                                    <TopicIcon sx={{ fontSize: 18, color: 'text.disabled' }} />
                                                </InputAdornment>
                                            ),
                                        }}
                                    />

                                    {/* Partitions & Replication — side by side */}
                                    <Stack direction="row" spacing={2}>
                                        <TextField
                                            label="Partitions"
                                            type="number"
                                            fullWidth
                                            value={partitions}
                                            onChange={(e) => onPartitionsChange(Number(e.target.value))}
                                            disabled={isEdit}
                                            inputProps={{ min: 1 }}
                                            helperText={isEdit ? 'Use partition management' : 'Recommended: 3–12'}
                                        />
                                        <TextField
                                            label="Replication Factor"
                                            type="number"
                                            fullWidth
                                            value={replicationFactor}
                                            onChange={(e) => onReplicationFactorChange(Number(e.target.value))}
                                            disabled={isEdit}
                                            inputProps={{ min: 1 }}
                                            helperText={isEdit ? undefined : 'Recommended: 3'}
                                        />
                                    </Stack>

                                    {/* General Configs */}
                                    {CONFIG_GROUPS.general.length > 0 && (
                                        <>
                                            <Divider sx={{ '&::before, &::after': { borderColor: alpha(theme.palette.divider, 0.4) } }}>
                                                <Chip
                                                    label="Configuration"
                                                    size="small"
                                                    variant="outlined"
                                                    sx={{
                                                        fontSize: '0.65rem',
                                                        fontWeight: 700,
                                                        letterSpacing: '0.05em',
                                                        textTransform: 'uppercase',
                                                        borderColor: alpha(theme.palette.divider, 0.3),
                                                        color: 'text.secondary',
                                                    }}
                                                />
                                            </Divider>
                                            <Grid container spacing={2}>
                                                {CONFIG_GROUPS.general.map(conf => (
                                                    <Grid size={6} key={conf.key}>
                                                        <TextField
                                                            label={conf.label}
                                                            fullWidth
                                                            select={conf.type === 'select'}
                                                            placeholder={conf.placeholder}
                                                            value={customConfigs[conf.key] || ''}
                                                            onChange={(e) => onConfigChange(conf.key, e.target.value)}
                                                            SelectProps={{ native: true }}
                                                        >
                                                            <option value="">Default</option>
                                                            {conf.options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                                                        </TextField>
                                                    </Grid>
                                                ))}
                                            </Grid>
                                        </>
                                    )}
                                </Stack>
                            )}

                            {/* ── RETENTION TAB ── */}
                            {formTab === 1 && (
                                <Stack spacing={2.5}>
                                    <Box sx={{
                                        px: 2, py: 1.5,
                                        borderRadius: 2,
                                        bgcolor: alpha(theme.palette.info.main, 0.06),
                                        border: '1px solid',
                                        borderColor: alpha(theme.palette.info.main, 0.12),
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 1,
                                    }}>
                                        <InfoIcon sx={{ fontSize: 16, color: 'info.main' }} />
                                        <Typography variant="caption" sx={{ color: 'info.main', fontWeight: 600 }}>
                                            Leave fields empty to use broker defaults. Values are in milliseconds unless noted.
                                        </Typography>
                                    </Box>
                                    <Grid container spacing={2}>
                                        {CONFIG_GROUPS.retention.map(conf => (
                                            <Grid size={6} key={conf.key}>
                                                <TextField
                                                    label={conf.label}
                                                    fullWidth
                                                    type={conf.type === 'number' ? 'number' : 'text'}
                                                    placeholder={conf.placeholder}
                                                    value={customConfigs[conf.key] || ''}
                                                    onChange={(e) => onConfigChange(conf.key, e.target.value)}
                                                />
                                            </Grid>
                                        ))}
                                    </Grid>
                                </Stack>
                            )}

                            {/* ── PERFORMANCE TAB ── */}
                            {formTab === 2 && (
                                <Grid container spacing={2}>
                                    {CONFIG_GROUPS.performance.map(conf => (
                                        <Grid size={6} key={conf.key}>
                                            <TextField
                                                label={conf.label}
                                                fullWidth
                                                type={conf.type === 'boolean' ? 'text' : 'number'}
                                                select={conf.type === 'boolean'}
                                                value={customConfigs[conf.key] || ''}
                                                onChange={(e) => onConfigChange(conf.key, e.target.value)}
                                                SelectProps={conf.type === 'boolean' ? { native: true } : undefined}
                                            >
                                                {conf.type === 'boolean' ? (
                                                    <>
                                                        <option value="">Default</option>
                                                        <option value="true">True</option>
                                                        <option value="false">False</option>
                                                    </>
                                                ) : null}
                                            </TextField>
                                        </Grid>
                                    ))}
                                </Grid>
                            )}

                            {/* ── ADVANCED TAB ── */}
                            {formTab === 3 && (
                                <Stack spacing={2.5}>
                                    {/* Add Config Row */}
                                    <Box sx={{
                                        p: 2,
                                        borderRadius: 2,
                                        border: '1px dashed',
                                        borderColor: alpha(theme.palette.primary.main, 0.25),
                                        bgcolor: alpha(theme.palette.primary.main, 0.02),
                                    }}>
                                        <Typography variant="caption" sx={{
                                            fontWeight: 800,
                                            color: 'primary.main',
                                            letterSpacing: '0.05em',
                                            textTransform: 'uppercase',
                                            display: 'block',
                                            mb: 1.5,
                                            fontSize: '0.65rem',
                                        }}>
                                            Add Custom Property
                                        </Typography>
                                        <Stack direction="row" spacing={1.5} alignItems="flex-start">
                                            <TextField
                                                label="Config Key"
                                                fullWidth
                                                value={newConfigKey}
                                                onChange={(e) => onNewConfigKeyChange(e.target.value)}
                                                placeholder="e.g. segment.index.bytes"
                                                InputProps={{
                                                    startAdornment: (
                                                        <InputAdornment position="start">
                                                            <KeyIcon sx={{ fontSize: 16, color: 'text.disabled' }} />
                                                        </InputAdornment>
                                                    ),
                                                }}
                                            />
                                            <TextField
                                                label="Value"
                                                fullWidth
                                                value={newConfigValue}
                                                onChange={(e) => onNewConfigValueChange(e.target.value)}
                                                placeholder="10485760"
                                                InputProps={{
                                                    startAdornment: (
                                                        <InputAdornment position="start">
                                                            <ValueIcon sx={{ fontSize: 16, color: 'text.disabled' }} />
                                                        </InputAdornment>
                                                    ),
                                                }}
                                            />
                                            <Tooltip title={!newConfigKey.trim() || !newConfigValue.trim() ? 'Enter both key and value' : 'Add configuration'}>
                                                <span>
                                                    <Button
                                                        variant="contained"
                                                        onClick={onAddAdvancedConfig}
                                                        disabled={!newConfigKey.trim() || !newConfigValue.trim()}
                                                        sx={{
                                                            height: 40,
                                                            minWidth: 44,
                                                            px: 2,
                                                            borderRadius: 1.5,
                                                            fontWeight: 800,
                                                            boxShadow: 'none',
                                                            '&:hover': { boxShadow: 'none' },
                                                        }}
                                                    >
                                                        <AddIcon sx={{ fontSize: 20 }} />
                                                    </Button>
                                                </span>
                                            </Tooltip>
                                        </Stack>
                                    </Box>

                                    {/* Custom Configs List */}
                                    {advancedConfigs.length > 0 && (
                                        <Box>
                                            <Typography variant="caption" sx={{
                                                fontWeight: 800,
                                                color: 'text.secondary',
                                                letterSpacing: '0.05em',
                                                textTransform: 'uppercase',
                                                display: 'block',
                                                mb: 1,
                                                fontSize: '0.65rem',
                                            }}>
                                                Custom Properties ({advancedConfigs.length})
                                            </Typography>
                                            <Stack spacing={0.75} sx={{ maxHeight: 220, overflow: 'auto', pr: 0.5 }}>
                                                {advancedConfigs.map(([key, value]) => (
                                                    <Box
                                                        key={key}
                                                        sx={{
                                                            display: 'flex',
                                                            justifyContent: 'space-between',
                                                            alignItems: 'center',
                                                            px: 2,
                                                            py: 1,
                                                            borderRadius: 1.5,
                                                            bgcolor: alpha(theme.palette.background.default, 0.6),
                                                            border: '1px solid',
                                                            borderColor: alpha(theme.palette.divider, 0.08),
                                                            transition: 'all 0.15s',
                                                            '&:hover': {
                                                                bgcolor: alpha(theme.palette.error.main, 0.04),
                                                                borderColor: alpha(theme.palette.error.main, 0.15),
                                                            }
                                                        }}
                                                    >
                                                        <Stack direction="row" spacing={2} alignItems="center" sx={{ flex: 1, minWidth: 0 }}>
                                                            <Typography
                                                                variant="body2"
                                                                sx={{
                                                                    fontFamily: 'monospace',
                                                                    fontWeight: 700,
                                                                    color: 'primary.main',
                                                                    fontSize: '0.8rem',
                                                                    whiteSpace: 'nowrap',
                                                                }}
                                                            >
                                                                {key}
                                                            </Typography>
                                                            <Box sx={{
                                                                width: 4, height: 4,
                                                                borderRadius: '50%',
                                                                bgcolor: 'text.disabled',
                                                                flexShrink: 0,
                                                            }} />
                                                            <Typography
                                                                variant="body2"
                                                                sx={{
                                                                    fontFamily: 'monospace',
                                                                    fontSize: '0.8rem',
                                                                    opacity: 0.8,
                                                                    overflow: 'hidden',
                                                                    textOverflow: 'ellipsis',
                                                                    whiteSpace: 'nowrap',
                                                                }}
                                                            >
                                                                {value}
                                                            </Typography>
                                                        </Stack>
                                                        <Tooltip title="Remove">
                                                            <IconButton
                                                                size="small"
                                                                onClick={() => onRemoveConfig(key)}
                                                                sx={{
                                                                    ml: 1,
                                                                    color: 'text.disabled',
                                                                    '&:hover': { color: 'error.main' },
                                                                }}
                                                            >
                                                                <DeleteIcon sx={{ fontSize: 16 }} />
                                                            </IconButton>
                                                        </Tooltip>
                                                    </Box>
                                                ))}
                                            </Stack>
                                        </Box>
                                    )}

                                    {advancedConfigs.length === 0 && (
                                        <Box sx={{
                                            py: 4,
                                            textAlign: 'center',
                                            borderRadius: 2,
                                            bgcolor: alpha(theme.palette.background.default, 0.3),
                                            border: '1px solid',
                                            borderColor: alpha(theme.palette.divider, 0.06),
                                        }}>
                                            <SecurityIcon sx={{ fontSize: 36, color: 'text.disabled', mb: 1 }} />
                                            <Typography variant="body2" color="text.secondary" fontWeight={600}>
                                                No custom properties configured
                                            </Typography>
                                            <Typography variant="caption" color="text.disabled">
                                                Add key-value pairs above for advanced configurations
                                            </Typography>
                                        </Box>
                                    )}
                                </Stack>
                            )}
                        </Box>
                    </>
                )}
            </DialogContent>

            {/* ── Footer ── */}
            <DialogActions sx={{
                px: 3, py: 2,
                borderTop: '1px solid',
                borderColor: 'divider',
                gap: 1,
            }}>
                <Button
                    onClick={onClose}
                    sx={{
                        fontWeight: 700,
                        px: 2.5,
                        borderRadius: 1.5,
                        color: 'text.secondary',
                    }}
                >
                    Cancel
                </Button>
                <Button
                    onClick={onSubmit}
                    variant="contained"
                    disabled={(!isEdit && !topicName) || (isEdit && (saving || fetchingConfigs))}
                    startIcon={
                        isEdit && saving
                            ? <CircularProgress size={18} color="inherit" />
                            : isEdit ? <SaveIcon /> : <AddIcon />
                    }
                    sx={{
                        fontWeight: 800,
                        px: 3,
                        borderRadius: 1.5,
                        boxShadow: 'none',
                        '&:hover': { boxShadow: 'none' },
                    }}
                >
                    {isEdit ? (saving ? 'Saving…' : 'Save Changes') : 'Create Topic'}
                </Button>
            </DialogActions>
        </Dialog>
    );
};
