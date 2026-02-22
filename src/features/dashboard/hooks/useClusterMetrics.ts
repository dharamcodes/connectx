import { useState, useEffect, useMemo } from 'react';
import { clusterApi } from '../../../services/clusterApi';
import { ClusterMetadata } from '../../connection/types';
import { useKafka } from '../../../store/KafkaContext';

export const useClusterMetrics = (timeRange: string = '1h') => {
    const { activeCluster, metricsHistory } = useKafka();
    const [metadata, setMetadata] = useState<ClusterMetadata | null>(null);
    const [loading, setLoading] = useState(true);

    const rangeConfig = useMemo(() => {
        const match = timeRange.match(/^(\d+)([mhdw])$/);
        if (match) {
            const value = parseInt(match[1]);
            const unit = match[2];
            let duration = 0;
            let format = 'HH:mm';

            switch (unit) {
                case 'm': duration = value * 60 * 1000; break;
                case 'h': duration = value * 60 * 60 * 1000; break;
                case 'd':
                    duration = value * 24 * 60 * 60 * 1000;
                    format = value >= 1 ? 'MM-DD HH:mm' : 'HH:mm';
                    break;
                case 'w':
                    duration = value * 7 * 24 * 60 * 60 * 1000;
                    format = 'MM-DD';
                    break;
            }
            return { duration, format };
        }
        return { duration: 60 * 60 * 1000, format: 'HH:mm' };
    }, [timeRange]);

    const metricsData = useMemo(() => {
        return metricsHistory.map(point => {
            const date = new Date(point.timestamp);
            const timeStr = rangeConfig.format === 'HH:mm'
                ? `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}:${date.getSeconds().toString().padStart(2, '0')}`
                : `${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;

            return {
                time: timeStr,
                ...point
            };
        });
    }, [metricsHistory, rangeConfig.format]);

    const trendData = useMemo(() => {
        return metricsHistory.slice(-20).map(m => ({ value: m.throughput }));
    }, [metricsHistory]);

    const trendPercent = useMemo(() => {
        if (metricsHistory.length < 4) return 0;
        const lastPoints = metricsHistory.slice(-3);
        const prevPoints = metricsHistory.slice(-6, -3);

        const avgCurrent = lastPoints.reduce((sum, p) => sum + p.throughput, 0) / lastPoints.length;
        const avgPrev = prevPoints.length > 0
            ? prevPoints.reduce((sum, p) => sum + p.throughput, 0) / prevPoints.length
            : 0;

        if (avgPrev === 0) return avgCurrent > 0 ? 100 : 0;
        return ((avgCurrent - avgPrev) / avgPrev) * 100;
    }, [metricsHistory]);

    useEffect(() => {
        const fetchMetadata = async () => {
            if (!activeCluster) {
                setMetadata(null);
                setLoading(false);
                return;
            }
            try {
                // @ts-ignore - Backend service types might need update or mapping
                const data = await clusterApi.getClusterMetadata(activeCluster.id);
                setMetadata(data);
            } catch (error) {
                console.error('Failed to fetch cluster metadata:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchMetadata();
        const intervalId = setInterval(fetchMetadata, 5000);
        return () => clearInterval(intervalId);
    }, [activeCluster]);

    return {
        metadata,
        loading,
        metricsData,
        trendData,
        trendPercent
    };
};
