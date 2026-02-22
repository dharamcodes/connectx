import React, { useState } from 'react';
import {
    Box, Card, Typography, alpha, useTheme, Button, Stack, Chip, Grid,
    Dialog, DialogTitle, DialogContent, IconButton
} from '@mui/material';
import {
    TableChartRounded as TopicIcon,
    GroupsRounded as GroupsIcon,
    DashboardCustomizeRounded as ToolsIcon,
    AddRounded as AddIcon,
    StorageRounded as StorageIcon,
    CloseRounded as CloseIcon,
    ListAltRounded as ListIcon
} from '@mui/icons-material';
import { useKafka } from '../../store/KafkaContext';
import { useClusterMetadata } from './hooks/useClusterMetadata';
import { ConnectionHeader } from './components/ConnectionHeader';
import { StatCardsGrid } from './components/StatCardsGrid';
import { NoConnectionCard } from './components/NoConnectionCard';
import TopicList from '../topics/TopicList';
import { useTopics } from '../topics/hooks/useTopics';
import { TopicFormDialog } from '../topics/components/TopicFormDialog';

interface ActionCardProps {
    title: string;
    description: string;
    icon: React.ReactNode;
    color: string;
    onClick: () => void;
    actionText: string;
}

const ActionCard: React.FC<ActionCardProps> = ({ title, description, icon, color, onClick, actionText }) => {
    const theme = useTheme();
    return (
        <Card
            onClick={onClick}
            sx={{
                p: 2.5, height: '100%', display: 'flex', flexDirection: 'column', cursor: 'pointer',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                border: '1px solid', borderColor: alpha(theme.palette.divider, 0.1),
                background: theme.palette.mode === 'dark'
                    ? `linear-gradient(135deg, ${alpha(color, 0.05)} 0%, ${alpha(theme.palette.background.paper, 0.5)} 100%)`
                    : `linear-gradient(135deg, ${alpha(color, 0.02)} 0%, ${theme.palette.background.paper} 100%)`,
                '&:hover': {
                    transform: 'translateY(-4px)',
                    borderColor: alpha(color, 0.4),
                    boxShadow: `0 12px 30px -10px ${alpha(color, 0.2)}`
                }
            }}
        >
            <Box sx={{
                p: 1.5, borderRadius: 2, bgcolor: alpha(color, 0.1), color: color,
                width: 'fit-content', mb: 2, display: 'flex'
            }}>
                {icon}
            </Box>
            <Typography variant="h6" fontWeight={800} gutterBottom>{title}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3, flex: 1 }}>{description}</Typography>
            <Button
                fullWidth
                variant="outlined"
                size="small"
                sx={{
                    borderWidth: '2px !important',
                    borderColor: alpha(color, 0.2),
                    color: color,
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    fontSize: '0.65rem',
                    letterSpacing: '0.05em',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                        borderColor: color,
                        bgcolor: alpha(color, 0.08),
                        boxShadow: `0 4px 12px ${alpha(color, 0.2)}`
                    }
                }}
            >
                {actionText}
            </Button>
        </Card>
    );
};

const AdminView: React.FC = () => {
    const { activeCluster, setSelectedTopic } = useKafka();
    const { metadata, loading, fetchMetadata } = useClusterMetadata(activeCluster?.id);
    const { createTopic, saving } = useTopics(activeCluster?.id);

    // Form State for Creator
    const [createOpen, setCreateOpen] = useState(false);
    const [topicName, setTopicName] = useState('');
    const [partitions, setPartitions] = useState<number | string>(1);
    const [replicationFactor, setReplicationFactor] = useState<number | string>(1);
    const [customConfigs, setCustomConfigs] = useState<Record<string, string>>({});

    // UI State
    const [managerOpen, setManagerOpen] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);

    const theme = useTheme();

    const handleRefresh = () => {
        setRefreshKey(prev => prev + 1);
        fetchMetadata();
    };

    const handleCreateSubmit = async () => {
        try {
            const success = await createTopic(topicName, Number(partitions), Number(replicationFactor), customConfigs);
            if (success) {
                setCreateOpen(false);
                handleRefresh();
                // Reset form
                setTopicName('');
                setPartitions(1);
                setReplicationFactor(1);
                setCustomConfigs({});
            }
        } catch (err) {
            console.error(err);
        }
    };

    if (!activeCluster) return <NoConnectionCard />;

    const actions = [
        {
            title: 'Create New Topic',
            description: 'Define partitions, replication, and custom configuration for a new Kafka topic.',
            icon: <AddIcon />,
            color: theme.palette.primary.main,
            actionText: 'Launch Creator',
            onClick: () => setCreateOpen(true)
        },
        {
            title: 'Manage Topics',
            description: 'View list of all topics, edit existing configurations, or remove unused topics.',
            icon: <ListIcon />,
            color: theme.palette.warning.main,
            actionText: 'Open Manager',
            onClick: () => setManagerOpen(true)
        },
        {
            title: 'Consumer Groups',
            description: 'Manage active consumers, check lag metrics, and reset offsets for troubleshooting.',
            icon: <GroupsIcon />,
            color: theme.palette.success.main,
            actionText: 'Manage Consumers',
            onClick: () => window.location.hash = 'workspace'
        },
        {
            title: 'Cluster Topology',
            description: 'Inspect broker distribution, controller status, and cross-broker health metrics.',
            icon: <StorageIcon />,
            color: theme.palette.info.main,
            actionText: 'View Infrastructure',
            onClick: () => window.location.hash = 'monitor'
        }
    ];

    return (
        <Box sx={{
            height: '100%', p: 3, display: 'flex', flexDirection: 'column', gap: 3, overflow: 'auto',
            bgcolor: 'background.default',
        }}>
            {/* Header Area */}
            <Box sx={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                p: 3, borderRadius: 4,
                border: '1px solid', borderColor: alpha(theme.palette.divider, 0.1),
                background: theme.palette.mode === 'dark'
                    ? 'rgba(30, 41, 59, 0.4)'
                    : 'rgba(255, 255, 255, 0.6)',
                backdropFilter: 'blur(20px)',
            }}>
                <Stack direction="row" spacing={2.5} alignItems="center">
                    <Box sx={{
                        p: 1.5, borderRadius: 2.5,
                        background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                        display: 'flex', color: 'white',
                        boxShadow: `0 8px 16px ${alpha(theme.palette.primary.main, 0.3)}`
                    }}>
                        <ToolsIcon sx={{ fontSize: 28 }} />
                    </Box>
                    <Box>
                        <Stack direction="row" spacing={1.5} alignItems="center">
                            <Typography variant="h4" fontWeight={900} letterSpacing="-0.03em">Control Center</Typography>
                            <Chip label="Admin Hub" size="small" sx={{ fontWeight: 800, px: 1, height: 24, bgcolor: alpha(theme.palette.primary.main, 0.1), color: 'primary.main' }} />
                        </Stack>
                        <Typography variant="body1" color="text.secondary" fontWeight={500}>System orchestration and cluster administration</Typography>
                    </Box>
                </Stack>

                <ConnectionHeader
                    clusterName={activeCluster.name}
                    environment={activeCluster.environment}
                    protocol={activeCluster.security_protocol}
                    bootstrap={activeCluster.bootstrap_servers}
                    loading={loading}
                    onRefresh={handleRefresh}
                />
            </Box>

            {/* Metrics Section */}
            <Box>
                <Typography variant="overline" sx={{ fontWeight: 900, color: 'text.disabled', letterSpacing: 2, mb: 2, display: 'block' }}>
                    Infrastructure Health
                </Typography>
                <StatCardsGrid metadata={metadata} loading={loading} />
            </Box>

            {/* Quick Actions Grid */}
            <Box sx={{ pb: 4 }}>
                <Typography variant="overline" sx={{ fontWeight: 900, color: 'text.disabled', letterSpacing: 2, mb: 2, display: 'block' }}>
                    Quick Management Actions
                </Typography>
                <Grid container spacing={3}>
                    {actions.map((action, idx) => (
                        <Grid size={{ xs: 12, sm: 6, md: 3 }} key={idx}>
                            <ActionCard {...action} />
                        </Grid>
                    ))}
                </Grid>
            </Box>

            {/* Topic Manager Dialog */}
            <Dialog
                open={managerOpen}
                onClose={() => setManagerOpen(false)}
                fullWidth
                maxWidth="lg"
                PaperProps={{
                    sx: { borderRadius: 4, height: '85vh', maxHeight: '90vh' }
                }}
            >
                <DialogTitle sx={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    borderBottom: '1px solid', borderColor: 'divider', p: 2.5
                }}>
                    <Stack direction="row" spacing={1.5} alignItems="center">
                        <Box sx={{ p: 1, borderRadius: 1.5, bgcolor: alpha(theme.palette.warning.main, 0.1), color: 'warning.main', display: 'flex' }}>
                            <TopicIcon />
                        </Box>
                        <Box>
                            <Typography variant="h6" fontWeight={800}>Topic Management Console</Typography>
                            <Typography variant="caption" color="text.secondary">View, edit, and maintain cluster topics</Typography>
                        </Box>
                    </Stack>
                    <IconButton onClick={() => setManagerOpen(false)} size="small" sx={{ bgcolor: alpha(theme.palette.divider, 0.05) }}>
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>
                <DialogContent sx={{ p: 0, overflow: 'hidden' }}>
                    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                        <TopicList
                            paginated={true}
                            defaultPageSize={10}
                            refreshTrigger={refreshKey}
                            onTopicChange={() => { handleRefresh(); setSelectedTopic(null); }}
                        />
                    </Box>
                </DialogContent>
            </Dialog>

            {/* Separate Creator Dialog */}
            <TopicFormDialog
                open={createOpen}
                isEdit={false}
                onClose={() => setCreateOpen(false)}
                onSubmit={handleCreateSubmit}
                selectedTopic={null}
                formTab={0}
                onTabChange={() => { }}
                topicName={topicName}
                onTopicNameChange={setTopicName}
                partitions={partitions}
                onPartitionsChange={setPartitions}
                replicationFactor={replicationFactor}
                onReplicationFactorChange={setReplicationFactor}
                customConfigs={customConfigs}
                onConfigChange={(key, val) => setCustomConfigs(prev => ({ ...prev, [key]: val }))}
                onRemoveConfig={(key) => setCustomConfigs(prev => {
                    const next = { ...prev };
                    delete next[key];
                    return next;
                })}
                saving={saving}
                fetchingConfigs={false}
                newConfigKey=""
                onNewConfigKeyChange={() => { }}
                newConfigValue=""
                onNewConfigValueChange={() => { }}
                onAddAdvancedConfig={() => { }}
            />
        </Box>
    );
};

export default AdminView;
