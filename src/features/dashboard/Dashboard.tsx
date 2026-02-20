import React from 'react';
import { Box } from '@mui/material';
import ClusterMetrics from './components/ClusterMetrics';
import { useKafka } from '../../store/KafkaContext';
import { useDashboard } from './hooks/useDashboard';
import { DashboardHeader } from './components/DashboardHeader';
import { DashboardConnectDialog } from './components/DashboardConnectDialog';
import { NoClusterConnected } from './components/NoClusterConnected';

const Dashboard: React.FC = () => {
    const { activeCluster, setActiveCluster } = useKafka();
    const {
        lastRefresh,
        clusters,
        isConnectOpen,
        setIsConnectOpen,
        selectedBrokerId,
        setSelectedBrokerId,
        handleOpenConnect,
        handleConnectClick,
        handleDisconnect,
        refresh
    } = useDashboard(activeCluster as any, setActiveCluster as any);

    const clusterName = activeCluster?.name || 'No Cluster';

    return (
        <Box sx={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            p: { xs: 1, sm: 1.5 },
            gap: { xs: 1, sm: 1.5 }
        }}>
            <DashboardHeader
                clusterName={clusterName}
                isActive={!!activeCluster}
                lastRefresh={lastRefresh}
                onRefresh={refresh}
                onConnect={handleOpenConnect}
            />

            <Box sx={{ flex: 1, overflow: 'hidden', minHeight: 0 }}>
                {activeCluster ? (
                    <ClusterMetrics timeRange="1h" />
                ) : (
                    <NoClusterConnected onConnect={handleOpenConnect} />
                )}
            </Box>

            <DashboardConnectDialog
                open={isConnectOpen}
                onClose={() => setIsConnectOpen(false)}
                clusters={clusters}
                selectedBrokerId={selectedBrokerId}
                onSelectedBrokerIdChange={setSelectedBrokerId}
                onConnect={handleConnectClick}
                onDisconnect={handleDisconnect}
                isActive={!!activeCluster}
            />
        </Box>
    );
};

export default Dashboard;
