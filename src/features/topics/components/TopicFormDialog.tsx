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
    alpha
} from '@mui/material';
import { AddRounded as AddIcon, SaveRounded as SaveIcon, SettingsRounded as SettingsIcon, TimerRounded as TimerIcon, SpeedRounded as SpeedIcon, SecurityRounded as SecurityIcon, DeleteRounded as DeleteIcon } from '@mui/icons-material';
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
    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle sx={{ borderBottom: 1, borderColor: 'divider' }}>
                <Typography variant="h6">
                    {isEdit ? `Edit Topic: ${selectedTopic?.name}` : 'Create New Topic'}
                </Typography>
            </DialogTitle>
            <DialogContent sx={{ p: 4, bgcolor: (theme) => alpha(theme.palette.background.default, 0.5) }}>
                {fetchingConfigs && isEdit ? (
                    <Box sx={{ py: 8, textAlign: 'center' }}><CircularProgress size={32} /></Box>
                ) : (
                    <Box sx={{ mt: 2 }}>
                        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
                            <Tabs value={formTab} onChange={(_, v) => onTabChange(v)}>
                                <Tab icon={<SettingsIcon sx={{ fontSize: 18 }} />} label="General" iconPosition="start" />
                                <Tab icon={<TimerIcon sx={{ fontSize: 18 }} />} label="Retention" iconPosition="start" />
                                <Tab icon={<SpeedIcon sx={{ fontSize: 18 }} />} label="Performance" iconPosition="start" />
                                <Tab icon={<SecurityIcon sx={{ fontSize: 18 }} />} label="Advanced" iconPosition="start" />
                            </Tabs>
                        </Box>

                        {formTab === 0 && (
                            <Grid container spacing={3}>
                                <Grid size={12}>
                                    <TextField label="Topic Name" fullWidth value={topicName} onChange={(e) => onTopicNameChange(e.target.value)} disabled={isEdit} autoFocus={!isEdit} variant="outlined" placeholder="e.g. user-events-v1" helperText={isEdit ? "Topic name cannot be changed" : ""} sx={{ '& .MuiInputBase-root': { minHeight: 52 } }} />
                                </Grid>
                                <Grid size={6}>
                                    <TextField label="Partitions" type="number" fullWidth value={partitions} onChange={(e) => onPartitionsChange(Number(e.target.value))} disabled={isEdit} inputProps={{ min: 1 }} helperText={isEdit ? "Use Partition Management for changes" : ""} sx={{ '& .MuiInputBase-root': { minHeight: 52 } }} />
                                </Grid>
                                <Grid size={6}>
                                    <TextField label="Replication Factor" type="number" fullWidth value={replicationFactor} onChange={(e) => onReplicationFactorChange(Number(e.target.value))} disabled={isEdit} inputProps={{ min: 1 }} sx={{ '& .MuiInputBase-root': { minHeight: 52 } }} />
                                </Grid>
                                {CONFIG_GROUPS.general.map(conf => (
                                    <Grid size={6} key={conf.key}>
                                        <TextField label={conf.label} fullWidth select={conf.type === 'select'} placeholder={conf.placeholder} value={customConfigs[conf.key] || ''} onChange={(e) => onConfigChange(conf.key, e.target.value)} SelectProps={{ native: true }} sx={{ '& .MuiInputBase-root': { minHeight: 52 } }}>
                                            <option value="">Default</option>
                                            {conf.options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                                        </TextField>
                                    </Grid>
                                ))}
                            </Grid>
                        )}

                        {formTab === 1 && (
                            <Grid container spacing={2}>
                                {CONFIG_GROUPS.retention.map(conf => (
                                    <Grid size={6} key={conf.key}>
                                        <TextField label={conf.label} fullWidth type={conf.type === 'number' ? 'number' : 'text'} placeholder={conf.placeholder} value={customConfigs[conf.key] || ''} onChange={(e) => onConfigChange(conf.key, e.target.value)} sx={{ '& .MuiInputBase-root': { minHeight: 52 } }} />
                                    </Grid>
                                ))}
                            </Grid>
                        )}

                        {formTab === 2 && (
                            <Grid container spacing={2}>
                                {CONFIG_GROUPS.performance.map(conf => (
                                    <Grid size={6} key={conf.key}>
                                        <TextField label={conf.label} fullWidth type={conf.type === 'boolean' ? 'text' : 'number'} select={conf.type === 'boolean'} value={customConfigs[conf.key] || ''} onChange={(e) => onConfigChange(conf.key, e.target.value)} SelectProps={conf.type === 'boolean' ? { native: true } : undefined} sx={{ '& .MuiInputBase-root': { minHeight: 52 } }}>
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

                        {formTab === 3 && (
                            <Stack spacing={2}>
                                <Stack direction="row" spacing={1} alignItems="flex-start">
                                    <TextField label="Config Key" fullWidth value={newConfigKey} onChange={(e) => onNewConfigKeyChange(e.target.value)} placeholder="e.g. segment.index.bytes" sx={{ '& .MuiInputBase-root': { minHeight: 52 } }} />
                                    <TextField label="Value" fullWidth value={newConfigValue} onChange={(e) => onNewConfigValueChange(e.target.value)} placeholder="10485760" sx={{ '& .MuiInputBase-root': { minHeight: 52 } }} />
                                    <Button variant="outlined" startIcon={<AddIcon />} onClick={onAddAdvancedConfig} sx={{ height: 52, whiteSpace: 'nowrap' }}>Add</Button>
                                </Stack>
                                <Divider />
                                <Box sx={{ maxHeight: 240, overflow: 'auto', pr: 1 }}>
                                    {Object.entries(customConfigs).filter(([k]) => ![...CONFIG_GROUPS.general, ...CONFIG_GROUPS.retention, ...CONFIG_GROUPS.performance].some(c => c.key === k)).map(([key, value]) => (
                                        <Box key={key} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 1, mb: 1, borderRadius: 1, bgcolor: 'action.hover' }}>
                                            <Box><Typography variant="caption" color="primary" fontWeight={700} sx={{ display: 'block' }}>{key}</Typography><Typography variant="body2">{value}</Typography></Box>
                                            <IconButton size="small" color="error" onClick={() => onRemoveConfig(key)}><DeleteIcon sx={{ fontSize: 18 }} /></IconButton>
                                        </Box>
                                    ))}
                                </Box>
                            </Stack>
                        )}
                    </Box>
                )}
            </DialogContent>
            <Divider />
            <DialogActions sx={{ px: 3, py: 2 }}>
                <Button onClick={onClose}>Cancel</Button>
                <Button onClick={onSubmit} variant="contained" disabled={(!isEdit && !topicName) || (isEdit && (saving || fetchingConfigs))} size="large" startIcon={isEdit && saving ? <CircularProgress size={20} color="inherit" /> : isEdit ? <SaveIcon /> : <AddIcon />}>
                    {isEdit ? (saving ? 'Saving...' : 'Save Changes') : 'Create Topic'}
                </Button>
            </DialogActions>
        </Dialog>
    );
};
