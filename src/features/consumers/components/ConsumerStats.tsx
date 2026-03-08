import React from 'react';
import { Stack, Box, Typography, alpha, useTheme } from '@mui/material';

interface ConsumerStatsProps {
    totalLag: number;
    totalMembers: number;
    groupCount: number;
}

export const ConsumerStats: React.FC<ConsumerStatsProps> = ({ totalLag, totalMembers, groupCount }) => {
    const theme = useTheme();
    return (
        <Stack direction="row" spacing={{ xs: 1, sm: 1.5 }} sx={{ flexWrap: 'wrap' }}>
            {[
                { label: 'Total Lag', value: (totalLag || 0).toLocaleString(), color: theme.palette.error.main, labelFull: 'Unprocessed Messages' },
                { label: 'Active Members', value: totalMembers, color: theme.palette.success.main, labelFull: 'Live Consumers' },
                { label: 'Managed Groups', value: groupCount, color: theme.palette.primary.main, labelFull: 'Tracked Consumer Groups' },
            ].map((s, idx) => (
                <Box key={idx} sx={{
                    flex: 1, minWidth: 140, p: { xs: 1, sm: 1.5 }, borderRadius: 1.5, border: '1px solid', borderColor: 'divider',
                    bgcolor: alpha(s.color, 0.03), borderLeft: `4px solid ${s.color}`
                }}>
                    <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.6rem', letterSpacing: '0.05em' }}>
                        {s.label}
                    </Typography>
                    <Stack direction="row" alignItems="baseline" spacing={0.5}>
                        <Typography variant="h5" sx={{ fontWeight: 900, color: s.color }}>{s.value}</Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary', opacity: 0.6, fontSize: '0.65rem' }}>{s.labelFull}</Typography>
                    </Stack>
                </Box>
            ))}
        </Stack>
    );
};
