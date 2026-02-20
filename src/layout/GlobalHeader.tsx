import React from 'react';
import {
    AppBar, Toolbar, Box, Typography, IconButton, Tabs, Tab
} from '@mui/material';
import {
    Brightness4 as DarkModeIcon,
    Brightness7 as LightModeIcon,
    Hub as LogoIcon,
    Dashboard as DashboardIcon,
    SettingsEthernet as ConnectIcon,
    Group as ConsumersIcon,
    Send as PublisherIcon
} from '@mui/icons-material';

interface GlobalHeaderProps {
    mode: 'light' | 'dark';
    onToggleMode: () => void;
    activeCluster: any;
    currentHash: string;
}

const APPBAR_H = 50;

export const GlobalHeader: React.FC<GlobalHeaderProps> = ({
    mode, onToggleMode, activeCluster, currentHash
}) => {
    const tabs = [
        { value: 'clusters', label: 'Clusters', icon: <ConnectIcon sx={{ fontSize: 13 }} />, color: '#38BDF8' },
        { value: 'producers', label: 'Producers', icon: <PublisherIcon sx={{ fontSize: 13 }} />, color: '#FBBF24' },
        { value: 'consumers', label: 'Consumers', icon: <ConsumersIcon sx={{ fontSize: 13 }} />, color: '#34D399' },
        { value: 'monitor', label: 'Monitor', icon: <DashboardIcon sx={{ fontSize: 13 }} />, color: mode === 'dark' ? '#818CF8' : '#4F46E5' },
    ];

    return (
        <AppBar position="fixed" sx={{ zIndex: (t) => t.zIndex.drawer + 1 }}>
            <Toolbar sx={{ px: 1.5, height: APPBAR_H, minHeight: APPBAR_H, justifyContent: 'space-between', gap: 1 }}>
                {/* Logo */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
                    <Box sx={{
                        width: 28, height: 28, borderRadius: 1.5,
                        bgcolor: mode === 'dark' ? '#6366F1' : '#4F46E5',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        flexShrink: 0,
                    }}>
                        <LogoIcon sx={{ fontSize: 15, color: '#fff' }} />
                    </Box>
                    <Box sx={{ display: { xs: 'none', sm: 'block' }, lineHeight: 1 }}>
                        <Typography sx={{ fontWeight: 800, fontSize: '0.95rem', letterSpacing: '-0.02em', color: 'text.primary', lineHeight: 1.1 }}>ConnectX</Typography>
                        <Typography sx={{ fontSize: '0.52rem', fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'primary.main', lineHeight: 1, display: 'block' }}>Kafka Studio</Typography>
                    </Box>
                </Box>

                {/* Tabs */}
                <Box sx={{ flexGrow: 1, display: 'flex', justifyContent: 'center' }}>
                    <Tabs
                        value={currentHash}
                        sx={{
                            height: APPBAR_H,
                            '& .MuiTabs-indicator': { display: 'none' },
                            '& .MuiTab-root': {
                                px: 1,
                                minHeight: APPBAR_H,
                                minWidth: 60,
                                borderRadius: 1,
                                '&:hover': { bgcolor: mode === 'dark' ? 'rgba(148,163,184,0.05)' : 'rgba(15,23,42,0.04)' },
                            }
                        }}
                    >
                        {tabs.map((tab) => (
                            <Tab
                                key={tab.value}
                                component="a"
                                href={`#${tab.value}`}
                                value={tab.value}
                                icon={<Box sx={{ color: currentHash === tab.value ? tab.color : 'inherit', display: 'flex' }}>{tab.icon}</Box>}
                                iconPosition="start"
                                label={
                                    <Box sx={{ position: 'relative' }}>
                                        <Typography sx={{
                                            fontSize: { xs: '0', sm: '0.64rem' },
                                            fontWeight: 600, letterSpacing: '0.07em',
                                            textTransform: 'uppercase',
                                            color: currentHash === tab.value ? tab.color : 'inherit',
                                            transition: 'color 0.15s',
                                            display: { xs: 'none', sm: 'block' },
                                        }}>{tab.label}</Typography>
                                        <Box sx={{
                                            position: 'absolute', bottom: -17, left: 0, right: 0,
                                            height: 2, borderRadius: '2px 2px 0 0',
                                            bgcolor: tab.color,
                                            opacity: currentHash === tab.value ? 1 : 0,
                                            transition: 'opacity 0.15s',
                                        }} />
                                    </Box>
                                }
                            />
                        ))}
                    </Tabs>
                </Box>

                {/* Right side */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexShrink: 0 }}>
                    <IconButton onClick={onToggleMode} size="small" sx={{
                        width: 28, height: 28, borderRadius: 1, color: 'text.secondary',
                        border: `1px solid ${mode === 'dark' ? 'rgba(148,163,184,0.12)' : 'rgba(148,163,184,0.25)'}`,
                        '&:hover': { color: 'primary.main', borderColor: 'primary.main', bgcolor: 'transparent' }
                    }}>
                        {mode === 'dark' ? <LightModeIcon sx={{ fontSize: 14 }} /> : <DarkModeIcon sx={{ fontSize: 14 }} />}
                    </IconButton>

                    <Box sx={{
                        display: { xs: 'none', md: 'flex' },
                        alignItems: 'center', gap: 0.6, px: 1.1, py: 0.4, borderRadius: 1,
                        bgcolor: activeCluster ? 'rgba(52,211,153,0.07)' : 'rgba(248,113,113,0.07)',
                        border: `1px solid ${activeCluster ? 'rgba(52,211,153,0.22)' : 'rgba(248,113,113,0.18)'}`,
                    }}>
                        <Box sx={{
                            width: 6, height: 6, borderRadius: '50%',
                            bgcolor: activeCluster ? '#34D399' : '#F87171',
                            animation: activeCluster ? 'pulse 2s infinite' : 'none',
                            '@keyframes pulse': { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.45 } }
                        }} />
                        <Typography sx={{
                            fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.07em',
                            textTransform: 'uppercase', color: activeCluster ? '#34D399' : '#F87171',
                            maxWidth: 88, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                        }}>
                            {activeCluster ? activeCluster.name : 'Offline'}
                        </Typography>
                    </Box>
                </Box>
            </Toolbar>
        </AppBar>
    );
};
