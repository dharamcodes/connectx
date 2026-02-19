import React from 'react';
import {
    Drawer,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Box,
    Toolbar
} from '@mui/material';
import {
    Dashboard as DashboardIcon,
    Hub as ClusterIcon,
    Topic as TopicIcon,
    Group as ConsumerIcon,
    Send as PublisherIcon,
    Search as BrowserIcon,
    BarChart as MonitoringIcon
} from '@mui/icons-material';

const drawerWidth = 240;

const Sidebar: React.FC = () => {
    const navItems = [
        { id: 'dashboard', label: 'Dashboard', icon: <DashboardIcon /> },
        { id: 'clusters', label: 'Clusters', icon: <ClusterIcon /> },
        { id: 'topics', label: 'Topics', icon: <TopicIcon /> },
        { id: 'consumers', label: 'Consumers', icon: <ConsumerIcon /> },
        { id: 'publisher', label: 'Publisher', icon: <PublisherIcon /> },
        { id: 'browser', label: 'Browser', icon: <BrowserIcon /> },
        { id: 'monitoring', label: 'Monitoring', icon: <MonitoringIcon /> },
    ];

    const currentHash = window.location.hash.replace('#', '') || 'dashboard';

    return (
        <Drawer
            variant="permanent"
            sx={{
                width: drawerWidth,
                flexShrink: 0,
                [`& .MuiDrawer-paper`]: {
                    width: drawerWidth,
                    boxSizing: 'border-box',
                    bgcolor: 'background.default', // Matches page background for seamless look
                    borderRight: '1px solid',
                    borderColor: 'divider',
                },
            }}
        >
            <Toolbar />
            <Box sx={{ overflow: 'auto', mt: 2, px: 2 }}>
                <List sx={{ gap: 0.5, display: 'flex', flexDirection: 'column' }}>
                    {navItems.map((item) => (
                        <ListItem key={item.id} disablePadding>
                            <ListItemButton
                                component="a"
                                href={`#${item.id}`}
                                selected={currentHash === item.id}
                                sx={{
                                    borderRadius: 2,
                                    '&.Mui-selected': {
                                        bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(99, 102, 241, 0.12)' : 'rgba(99, 102, 241, 0.08)',
                                        color: 'primary.main',
                                        '& .MuiListItemIcon-root': { color: 'primary.main' }
                                    },
                                    '&:hover': {
                                        bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.04)' : 'rgba(0, 0, 0, 0.04)',
                                    }
                                }}
                            >
                                <ListItemIcon sx={{ minWidth: 44, color: 'text.secondary' }}>
                                    {item.icon}
                                </ListItemIcon>
                                <ListItemText
                                    primary={item.label}
                                    primaryTypographyProps={{
                                        fontSize: 14,
                                        fontWeight: currentHash === item.id ? 700 : 500
                                    }}
                                />
                            </ListItemButton>
                        </ListItem>
                    ))}
                </List>
            </Box>
        </Drawer>
    );
};

export default Sidebar;
