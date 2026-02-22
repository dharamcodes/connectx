import React, { useMemo, useEffect, useState } from 'react';
import {
    Box, Typography, CircularProgress,
    Stack, Chip, Button, alpha, useTheme, Card, CardContent
} from '@mui/material';
import {
    TopicRounded as TopicIcon,
    EqualizerRounded as StatsIcon,
    SettingsApplicationsRounded as ConfigIcon,
    HistoryRounded as HistoryIcon,
    PostAddRounded as ProduceIcon,
    DnsRounded as ClusterIcon
} from '@mui/icons-material';
import { useKafka } from '../../store/KafkaContext';
import { useTopics } from './hooks/useTopics';
import { TopicOverviewTab } from './components/TopicOverviewTab';
import { TopicConfigTab } from './components/TopicConfigTab';

const BrowseView: React.FC = () => {
    const theme = useTheme();
    const { activeCluster, selectedTopic } = useKafka();
    const { topics, fetchTopicConfigs, topicConfigs, fetchingConfigs } = useTopics(activeCluster?.id);

    const [viewMode, setViewMode] = useState<'overview' | 'messages' | 'config'>('overview');

    const activeTopic = useMemo(() => {
        return topics.find(t => t.name === selectedTopic) || null;
    }, [topics, selectedTopic]);

    useEffect(() => {
        if (selectedTopic) {
            fetchTopicConfigs(selectedTopic);
        }
    }, [selectedTopic, fetchTopicConfigs]);

    if (!activeCluster) {
        return (
            <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', p: 4, textAlign: 'center' }}>
                <ClusterIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
                <Typography variant="h6">Connect to a cluster first</Typography>
                <Typography color="text.secondary">Use the Navigator in the sidebar or the Home tab to select a Kafka environment.</Typography>
            </Box>
        );
    }

    return (
        <Box sx={{ display: 'flex', height: '100%', overflow: 'hidden' }}>
            {/* Content Area */}
            <Box sx={{ flex: 1, overflow: 'auto', display: 'flex', flexDirection: 'column', bgcolor: alpha(theme.palette.background.default, 0.2) }}>
                {!activeTopic ? (
                    <Box sx={{
                        flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
                        justifyContent: 'center', p: 4, textAlign: 'center'
                    }}>
                        <Box sx={{
                            p: 3, borderRadius: '50%', mb: 3,
                            bgcolor: alpha(theme.palette.primary.main, 0.05),
                            border: '1px dashed', borderColor: alpha(theme.palette.primary.main, 0.2)
                        }}>
                            <TopicIcon sx={{ fontSize: 64, color: alpha(theme.palette.primary.main, 0.3) }} />
                        </Box>
                        <Typography variant="h5" fontWeight={800} gutterBottom>Ready to explore</Typography>
                        <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 400 }}>
                            Select a topic from the <b>Navigator</b> on the left to inspect partitions, configuration, and messages.
                        </Typography>
                    </Box>
                ) : (
                    <Box sx={{ p: 4, maxWidth: 1200, mx: 'auto', width: '100%' }}>
                        {/* Detail Header */}
                        <Box sx={{
                            display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4,
                            p: 3, borderRadius: 3, border: '1px solid', borderColor: alpha(theme.palette.divider, 0.1),
                            bgcolor: 'background.paper',
                            boxShadow: '0 4px 20px -12px rgba(0,0,0,0.1)'
                        }}>
                            <Box>
                                <Stack direction="row" spacing={1.5} alignItems="center">
                                    <Box sx={{ p: 1, borderRadius: 1.5, bgcolor: alpha(theme.palette.primary.main, 0.1), color: 'primary.main', display: 'flex' }}>
                                        <TopicIcon />
                                    </Box>
                                    <Typography variant="h4" fontWeight={900} letterSpacing="-0.02em">{activeTopic.name}</Typography>
                                    {activeTopic.is_internal && <Chip label="Internal" size="small" variant="outlined" color="warning" sx={{ height: 20, fontSize: '10px', fontWeight: 800 }} />}
                                </Stack>
                                <Typography color="text.secondary" variant="body2" sx={{ mt: 1, ml: 6 }}>
                                    Partitions: <b>{activeTopic.partitions}</b> • Replication: <b>{activeTopic.replication_factor}</b> • Status: <b style={{ color: theme.palette.success.main }}>{activeTopic.status}</b>
                                </Typography>
                            </Box>
                            <Button
                                variant="contained"
                                startIcon={<ProduceIcon />}
                                component="a"
                                href="#ops"
                                sx={{ borderRadius: 2, px: 3, fontWeight: 700 }}
                            >
                                Produce Message
                            </Button>
                        </Box>

                        <Box sx={{ display: 'flex', gap: 1.5, mb: 4, p: 0.5, bgcolor: alpha(theme.palette.divider, 0.05), borderRadius: 2, width: 'fit-content' }}>
                            <Button
                                size="small"
                                variant={viewMode === 'overview' ? 'contained' : 'text'}
                                onClick={() => setViewMode('overview')}
                                startIcon={<StatsIcon />}
                                sx={{ borderRadius: 1.5, px: 2, fontWeight: 700 }}
                            >
                                Overview
                            </Button>
                            <Button
                                size="small"
                                variant={viewMode === 'config' ? 'contained' : 'text'}
                                onClick={() => setViewMode('config')}
                                startIcon={<ConfigIcon />}
                                sx={{ borderRadius: 1.5, px: 2, fontWeight: 700 }}
                            >
                                Configuration
                            </Button>
                            <Button
                                size="small"
                                variant={viewMode === 'messages' ? 'contained' : 'text'}
                                onClick={() => setViewMode('messages')}
                                startIcon={<HistoryIcon />}
                                sx={{ borderRadius: 1.5, px: 2, fontWeight: 700 }}
                            >
                                Recent Messages
                            </Button>
                        </Box>

                        <Box>
                            {viewMode === 'overview' && <TopicOverviewTab topic={activeTopic} />}
                            {viewMode === 'config' && (
                                <Card variant="outlined" sx={{ borderRadius: 3, border: '1px solid', borderColor: alpha(theme.palette.divider, 0.1) }}>
                                    <CardContent sx={{ p: 0 }}>
                                        {fetchingConfigs ? (
                                            <Box sx={{ py: 10, textAlign: 'center' }}><CircularProgress size={32} /></Box>
                                        ) : (
                                            <TopicConfigTab configs={topicConfigs} />
                                        )}
                                    </CardContent>
                                </Card>
                            )}
                            {viewMode === 'messages' && (
                                <Card variant="outlined" sx={{ borderRadius: 3, p: 4, textAlign: 'center', border: '1px dashed' }}>
                                    <HistoryIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
                                    <Typography variant="h6" gutterBottom>Message Inspector</Typography>
                                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                                        Full message browsing, live streaming, and history are available in the Operations Hub.
                                    </Typography>
                                    <Button
                                        component="a"
                                        href="#ops"
                                        variant="outlined"
                                        sx={{ borderRadius: 2 }}
                                    >
                                        Open Operations Hub
                                    </Button>
                                </Card>
                            )}
                        </Box>
                    </Box>
                )}
            </Box>
        </Box>
    );
};

export default BrowseView;
