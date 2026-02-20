import { useState, useEffect } from 'react';
import { invoke } from '@tauri-apps/api/core';
export const useTopicOffsets = (activeCluster: any, activeConsumer: any, isConsuming: boolean) => {
    const [activeTopicHW, setActiveTopicHW] = useState<number>(0);

    useEffect(() => {
        if (!activeCluster || !activeConsumer || !isConsuming) return;

        let isMounted = true;
        const fetchHW = async () => {
            try {
                const offsets: any[] = await invoke('get_topic_offsets', {
                    clusterId: activeCluster.id,
                    topic: activeConsumer.topic,
                    partitions: [activeConsumer.partition]
                });
                if (isMounted && offsets.length > 0) setActiveTopicHW(offsets[0].high_watermark);
            } catch (e) {
                // Ignore errors
            }
        };

        fetchHW();
        const interval = setInterval(fetchHW, 2000);
        return () => {
            isMounted = false;
            clearInterval(interval);
        };
    }, [activeCluster, activeConsumer, isConsuming]);

    return { activeTopicHW };
};
