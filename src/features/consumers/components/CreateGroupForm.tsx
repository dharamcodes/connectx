import React from 'react';
import {
    Card, CardContent, Stack, Typography, FormControl, InputLabel,
    Select, MenuItem, TextField, Button, Checkbox, ListItemText, OutlinedInput,
    Alert, CircularProgress, SelectChangeEvent
} from '@mui/material';
import { GroupAddRounded as GroupAddIcon } from '@mui/icons-material';

interface CreateGroupFormProps {
    topics: { name: string; partitions: number }[];
    cgGroupId: string;
    onGroupIdChange: (val: string) => void;
    cgTopics: string[];
    onTopicsChange: (val: string[]) => void;
    cgProtocol: string;
    onProtocolChange: (val: string) => void;
    onCreate: () => void;
    loading: boolean;
    error: string | null;
}

export const CreateGroupForm: React.FC<CreateGroupFormProps> = ({
    topics,
    cgGroupId,
    onGroupIdChange,
    cgTopics,
    onTopicsChange,
    cgProtocol,
    onProtocolChange,
    onCreate,
    loading,
    error
}) => {
    return (
        <Card sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ flex: 1 }}>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                    <GroupAddIcon sx={{ fontSize: 20, color: 'primary.main' }} />
                    <Typography variant="subtitle2" fontWeight={800} sx={{ color: 'primary.main', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        Create Group
                    </Typography>
                </Stack>
                <Stack spacing={2.5}>
                    <TextField
                        label="Group ID *"
                        fullWidth
                        value={cgGroupId}
                        onChange={e => onGroupIdChange(e.target.value)}
                        placeholder="e.g. analytics-consumers"
                        sx={{ '& .MuiInputBase-root': { minHeight: 52 } }}
                    />
                    <FormControl fullWidth>
                        <InputLabel sx={{ bgcolor: 'background.paper', px: 1 }}>Topics</InputLabel>
                        <Select
                            multiple
                            value={cgTopics}
                            onChange={(e) => {
                                const value = e.target.value;
                                if (typeof value === 'string') {
                                    onTopicsChange(value.split(','));
                                } else {
                                    onTopicsChange(value as string[]);
                                }
                            }}
                            input={<OutlinedInput label="Topics" />}
                            renderValue={(selected) => {
                                if (Array.isArray(selected)) {
                                    return selected.join(', ');
                                }
                                return '';
                            }}
                            sx={{ minHeight: 52 }}
                        >
                            {topics.map((t) => (
                                <MenuItem key={t.name} value={t.name}>
                                    <Checkbox checked={cgTopics.indexOf(t.name) > -1} />
                                    <ListItemText primary={t.name} />
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                    <FormControl fullWidth>
                        <InputLabel sx={{ bgcolor: 'background.paper', px: 1 }}>Protocol</InputLabel>
                        <Select value={cgProtocol} label="Protocol" onChange={(e: SelectChangeEvent) => onProtocolChange(e.target.value)} sx={{ minHeight: 52 }}>
                            <MenuItem value="roundrobin">Round Robin</MenuItem>
                            <MenuItem value="range">Range</MenuItem>
                            <MenuItem value="sticky">Sticky</MenuItem>
                        </Select>
                    </FormControl>

                    {error && <Alert severity="error" sx={{ py: 0, fontSize: '0.75rem' }}>{error}</Alert>}

                    <Button
                        variant="outlined"
                        fullWidth
                        startIcon={loading ? <CircularProgress size={16} /> : <GroupAddIcon />}
                        onClick={onCreate}
                        disabled={loading || !cgGroupId.trim()}
                        sx={{ fontWeight: 800, mt: 'auto', height: 52 }}
                    >
                        {loading ? 'Processing...' : 'Provision Group'}
                    </Button>
                </Stack>
            </CardContent>
        </Card>
    );
};
