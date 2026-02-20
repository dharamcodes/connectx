export interface Topic {
    name: string;
    partitions: number;
}

export interface TopicStat {
    name: string;
    partitions: number;
    total_messages: number;
    consumer_groups: number;
}

export interface Header {
    key: string;
    value: string;
}

export interface HistoryEntry {
    id: string;
    ts: number;
    topic: string;
    partition: number;
    key: string;
    value: string;
    format: string;
    headers: Header[];
    status: 'ok' | 'error';
    offset?: number;
    error?: string;
}

export const FORMATS = ['String', 'JSON', 'Binary (Base64)'];
export const COMPRESSIONS = ['none', 'gzip', 'snappy', 'lz4', 'zstd'];
export const HISTORY_KEY = 'connectx_producer_history';
export const MAX_HISTORY = 100;

export function loadHistory(): HistoryEntry[] {
    try {
        return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
    } catch {
        return [];
    }
}

export function saveHistory(h: HistoryEntry[]) {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(h.slice(0, MAX_HISTORY)));
}

export function tryFormatJson(val: string): string {
    try {
        return JSON.stringify(JSON.parse(val), null, 2);
    } catch {
        return val;
    }
}
