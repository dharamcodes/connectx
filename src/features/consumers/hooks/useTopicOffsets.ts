import { useState, useEffect } from 'react';
import { invoke } from '@tauri-apps/api/core';
export const useTopicOffsets = (activeCluster: any, activeConsumer: any, isConsuming: boolean) => {
    const [activeTopicHW, setActiveTopicHW] = useState<number>(0);

    useEffect(() => {
        if (!activeCluster || !activeConsumer || !isConsuming || !activeConsumer.requests) return;

        let isMounted = true;
        const fetchHW = async () => {
            try {
                let totalHW = 0;
                // Group by topic to minimize invoke calls
                const topics = Array.from(new Set(activeConsumer.requests.map((r: any) => r.topic)));

                for (const topic of topics as string[]) {
                    const parts = activeConsumer.requests
                        .filter((r: any) => r.topic === topic)
                        .map((r: any) => r.partition);

                    if (parts.length === 0) continue;

                    const offsets: any[] = await invoke('get_topic_offsets', {
                        clusterId: activeCluster.id,
                        topic,
                        partitions: parts
                    });

                    if (offsets) {
                        offsets.forEach(o => {
                            if (typeof o.high_watermark === 'number') {
                                totalHW += o.high_watermark;
                            }
                        });
                    }
                }

                if (isMounted) setActiveTopicHW(totalHW);
            } catch (e) {
                console.error('[useTopicOffsets] Error:', e);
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
