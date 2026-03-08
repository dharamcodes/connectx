import { useMemo } from 'react';
import { ConsumerGroup } from '../types';

export const useLiveGroups = (groups: ConsumerGroup[], activeConsumer: any, activeTopicHW: number) => {
    return useMemo(() => {
        if (!activeConsumer || !activeConsumer.groupId) return groups;

        const gId = activeConsumer.groupId;
        const existingIndex = groups.findIndex(g => g.id === gId);

        // Sum current offsets from all partition requests
        const totalCurrentOffset = activeConsumer.requests.reduce((s: number, r: any) => s + (r.offset || 0), 0);
        const liveLag = Math.max(0, activeTopicHW - totalCurrentOffset);
        const activeTopics = activeConsumer.topics || [];

        if (existingIndex >= 0) {
            const clone = [...groups];
            const existing = clone[existingIndex];
            clone[existingIndex] = {
                ...existing,
                state: 'Stable',
                members: Math.max(existing.members, 1),
                total_lag: liveLag,
                topics: Array.from(new Set([...existing.topics, ...activeTopics])),
            };
            return clone;
        } else {
            return [{
                id: gId,
                state: 'Stable',
                members: 1,
                topics: activeTopics,
                total_lag: liveLag,
                coordinator_id: 0,
                protocol: 'simple'
            } as ConsumerGroup, ...groups];
        }
    }, [groups, activeConsumer, activeTopicHW]);
};
