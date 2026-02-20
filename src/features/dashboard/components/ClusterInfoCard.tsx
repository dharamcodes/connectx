import React from 'react';
import { Card, CardContent, Typography, Box } from '@mui/material';

interface ClusterInfoCardProps {
    clusterId: string;
    version: string;
    mode: string;
    controller: string;
    uptime: string;
    format: string;
}

export const ClusterInfoCard: React.FC<ClusterInfoCardProps> = ({
    clusterId, version, mode, controller, uptime, format
}) => {
    const items = [
        { label: 'Cluster ID', value: clusterId },
        { label: 'Kafka Version', value: version },
        { label: 'Mode', value: mode },
        { label: 'Controller', value: controller },
        { label: 'Uptime', value: uptime },
        { label: 'Message Format', value: format }
    ];

    return (
        <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ p: { xs: 1.5, md: 2 }, flex: 1, display: 'flex', flexDirection: 'column' }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5, color: 'primary.main' }}>
                    Cluster Information
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, flex: 1, justifyContent: 'center' }}>
                    {items.map((item, idx) => (
                        <Box key={idx} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="body2" sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>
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
