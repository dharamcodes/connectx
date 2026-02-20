import React, { useState } from 'react';
import {
    Box,
    Card,
    CardContent,
    IconButton,
    Drawer,
    useMediaQuery,
    useTheme
} from '@mui/material';
import { MenuRounded as MenuIcon } from '@mui/icons-material';
import ClusterSidebar from '../clusters/ClusterSidebar';
import TopicList from '../topics/TopicList';
import { useKafka } from '../../store/KafkaContext';
import { useClusterMetadata } from './hooks/useClusterMetadata';
import { ConnectionHeader } from './components/ConnectionHeader';
import { StatCardsGrid } from './components/StatCardsGrid';
import { NoConnectionCard } from './components/NoConnectionCard';

const ConnectionView: React.FC = () => {
    const { activeCluster } = useKafka();
    // Use the hook for metadata management
    const { metadata, loading, fetchMetadata } = useClusterMetadata(activeCluster?.id);

    const [refreshKey, setRefreshKey] = useState(0);
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));

    const handleRefresh = () => {
        setRefreshKey(prev => prev + 1);
        fetchMetadata();
    };

    return (
        <Box sx={{
            display: 'flex',
            height: '100%',
            overflow: 'hidden',
            flexDirection: { xs: 'column', md: 'row' },
            p: { xs: 1, sm: 1.5 },
            gap: { xs: 1, sm: 1.5 },
            bgcolor: 'background.default'
        }}>
            {/* Left Column (30%) - Sidebar */}
            {isMobile ? (
                <>
                    <IconButton
                        onClick={() => setSidebarOpen(true)}
                        sx={{
                            position: 'fixed', bottom: 16, right: 16, zIndex: 1000,
                            bgcolor: 'primary.main', color: 'white', '&:hover': { bgcolor: 'primary.dark' },
                            boxShadow: 3
                        }}
                    >
                        <MenuIcon />
                    </IconButton>
                    <Drawer
                        open={sidebarOpen}
                        onClose={() => setSidebarOpen(false)}
                        variant="temporary"
                        sx={{
                            '& .MuiDrawer-paper': {
                                width: 280,
                                boxSizing: 'border-box',
                                bgcolor: 'background.paper',
                            }
                        }}
                    >
                        <ClusterSidebar />
                    </Drawer>
                </>
            ) : (
                <Box sx={{
                    flex: '0 0 30%',
                    minWidth: 320,
                    height: '100%',
                    border: `1px solid`,
                    borderColor: 'divider',
                    borderRadius: 1,
                    bgcolor: 'background.paper',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column'
                }}>
                    <ClusterSidebar />
                </Box>
            )}

            {/* Right Column (70%) - Main Content */}
            <Box sx={{
                flex: 1,
                minWidth: 0,
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
                gap: { xs: 1, sm: 1.5 }
            }}>
                {!activeCluster ? (
                    <NoConnectionCard />
                ) : (
                    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', gap: { xs: 1, sm: 1.5 } }}>
                        {/* Header & Stats Container */}
                        <Card>
                            <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 1, sm: 1.5 } }}>
                                <ConnectionHeader
                                    clusterName={activeCluster.name}
                                    environment={activeCluster.environment}
                                    protocol={activeCluster.security_protocol}
                                    bootstrap={activeCluster.bootstrap_servers}
                                    loading={loading}
                                    onRefresh={handleRefresh}
                                />
                                <StatCardsGrid metadata={metadata} loading={loading} />
                            </CardContent>
                        </Card>

                        {/* Topics Table Integration */}
                        <Box sx={{ flex: 1, minHeight: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                            <TopicList
                                paginated={true}
                                defaultPageSize={10}
                                refreshTrigger={refreshKey}
                                onTopicChange={handleRefresh}
                            />
                        </Box>
                    </Box>
                )}
            </Box>
        </Box >
    );
};

export default ConnectionView;
