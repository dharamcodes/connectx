import React from 'react';
import { Card, CardContent, Typography, Box, useTheme } from '@mui/material';

interface ClusterDetailsProps {
    clusterId: string;
    version: string;
    mode: string;
    controller: string;
    uptime: string;
    format: string;
}

export const ClusterDetails: React.FC<ClusterDetailsProps> = ({
    clusterId, version, mode, controller, uptime, format
}) => {
    const theme = useTheme();
    const items = [
        { label: 'CLUSTER ID', value: clusterId || 'N/A' },
        { label: 'KAFKA VERSION', value: version || 'Unknown' },
        { label: 'MODE', value: mode || 'Unknown' },
        { label: 'CONTROLLER', value: controller || 'N/A' },
        { label: 'UPTIME', value: uptime || 'N/A' },
        { label: 'MSG FORMAT', value: format || 'Unknown' }
    ];

    return (
        <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ p: { xs: 1.5, md: 2 }, flex: 1, display: 'flex', flexDirection: 'column' }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5, color: theme.palette.primary.main, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Cluster Information
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, flex: 1, justifyContent: 'center' }}>
                    {items.map((item, idx) => (
                        <Box key={idx} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="body2" sx={{ fontSize: '0.75rem', color: 'text.secondary', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>
                                {item.label}
                            </Typography>
                            <Typography variant="body2" sx={{ fontWeight: 700, fontSize: '0.8rem', fontFamily: 'monospace' }}>
                                {item.value}
                            </Typography>
                        </Box>
                    ))}
                </Box>
            </CardContent>
        </Card>
    );
};
