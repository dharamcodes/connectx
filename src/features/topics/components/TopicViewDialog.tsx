import React from 'react';
import {
    Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography,
    Box, Tabs, Tab, Stack, Chip, alpha, CircularProgress
} from '@mui/material';
import { Topic, ConfigEntry } from '../types';
import { TopicOverviewTab } from './TopicOverviewTab';
import { TopicPartitionsTab } from './TopicPartitionsTab';
import { TopicConfigTab } from './TopicConfigTab';
import { TopicMetricsTab } from './TopicMetricsTab';

interface TopicViewDialogProps {
    open: boolean;
    onClose: () => void;
    topic: Topic | null;
    configs: ConfigEntry[];
    loadingConfigs: boolean;
    viewTab: number;
    onTabChange: (tab: number) => void;
}

export const TopicViewDialog: React.FC<TopicViewDialogProps> = ({
    open, onClose, topic, configs, loadingConfigs, viewTab, onTabChange
}) => {
    if (!topic) return null;

    return (
        <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
            <DialogTitle sx={{ borderBottom: 1, borderColor: 'divider', pb: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box>
                        <Stack direction="row" spacing={1} alignItems="center">
                            <Typography variant="h6" fontWeight={800} color="primary">{topic.name}</Typography>
                            {topic.is_internal && <Chip label="INTERNAL" size="small" color="warning" sx={{ height: 20, fontSize: '10px', fontWeight: 800 }} />}
                        </Stack>
                        <Typography variant="caption" color="text.secondary">
                            Created by {topic.created_by} · Updated {new Date(topic.updated_at * 1000).toLocaleString()}
                        </Typography>
                    </Box>
                    <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                        <Tabs value={viewTab} onChange={(_, v) => onTabChange(v)}>
                            <Tab label="OVERVIEW" sx={{ fontWeight: 700 }} />
                            <Tab label="PARTITIONS" sx={{ fontWeight: 700 }} />
                            <Tab label="CONFIGURATION" sx={{ fontWeight: 700 }} />
                            <Tab label="METRICS" sx={{ fontWeight: 700 }} />
                        </Tabs>
                    </Box>
                </Box>
            </DialogTitle>
            <DialogContent sx={{ p: 0, bgcolor: (theme) => alpha(theme.palette.background.default, 0.4) }}>
                {loadingConfigs && viewTab === 2 ? (
                    <Box sx={{ py: 10, textAlign: 'center' }}><CircularProgress size={32} /></Box>
                ) : (
                    <Box sx={{ p: 3 }}>
                        {viewTab === 0 && <TopicOverviewTab topic={topic} />}
                        {viewTab === 1 && <TopicPartitionsTab topic={topic} />}
                        {viewTab === 2 && <TopicConfigTab configs={configs} />}
                        {viewTab === 3 && <TopicMetricsTab topic={topic} />}
                    </Box>
                )}
            </DialogContent>
            <DialogActions><Button onClick={onClose}>CLOSE</Button></DialogActions>
        </Dialog>
    );
};
