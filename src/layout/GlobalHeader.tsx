import React from 'react';
import {
    AppBar, Toolbar, Box, Typography, Tabs, Tab, useTheme, alpha
} from '@mui/material';
import {
    Brightness4Rounded as DarkModeIcon,
    Brightness7Rounded as LightModeIcon,
    StorageRounded as ClustersIcon,
    FileUploadRounded as ProduceIcon,
    FileDownloadRounded as ConsumeIcon,
    LayersRounded as TopicsIcon,
    TimelineRounded as MetricsIcon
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
    const theme = useTheme();
    const tabs = [
        { value: 'clusters', label: 'CLUSTERS', icon: <ClustersIcon sx={{ fontSize: 13 }} />, color: theme.palette.info.main },
        { value: 'producers', label: 'PRODUCERS', icon: <ProduceIcon sx={{ fontSize: 13 }} />, color: theme.palette.warning.light },
        { value: 'consumers', label: 'CONSUMERS', icon: <ConsumeIcon sx={{ fontSize: 13 }} />, color: theme.palette.error.light },
        { value: 'browser', label: 'EXPLORER', icon: <TopicsIcon sx={{ fontSize: 13 }} />, color: theme.palette.secondary.main },
        { value: 'monitor', label: 'METRICS', icon: <MetricsIcon sx={{ fontSize: 13 }} />, color: theme.palette.primary.main },
    ];
    return (
        <AppBar position="fixed" sx={{
            zIndex: (t) => t.zIndex.drawer + 1,
            backgroundColor: mode === 'dark' ? 'rgba(9, 10, 15, 0.75)' : 'rgba(255, 255, 255, 0.8)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            borderBottom: `1px solid ${mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)'}`,
        }}>
            <Toolbar sx={{ px: 1.5, height: APPBAR_H, minHeight: APPBAR_H, justifyContent: 'space-between', gap: 1 }}>
                {/* Logo */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexShrink: 0 }}>
                    <Box sx={{
                        width: 32, height: 32, borderRadius: 1,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        flexShrink: 0, overflow: 'hidden',
                        boxShadow: mode === 'dark' ? '0 2px 8px rgba(139, 92, 246, 0.35)' : '0 2px 8px rgba(79, 70, 229, 0.25)',
                    }}>
                        <img src="/app-icon.svg" alt="ConnectX Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                    </Box>
                    <Box sx={{ display: { xs: 'none', sm: 'block' }, lineHeight: 1 }}>
                        <Typography sx={{ fontWeight: 800, fontSize: '0.95rem', letterSpacing: '-0.02em', color: 'text.primary', lineHeight: 1.1 }}>ConnectX</Typography>
                        <Typography sx={{ fontSize: '0.52rem', fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'primary.main', lineHeight: 1, display: 'block' }}>Kafka Studio</Typography>
                    </Box>
                </Box>

                {/* Tabs */}
                <Box sx={{ flexGrow: 1, display: 'flex', justifyContent: 'center' }}>
                    {activeCluster && (
                        <Tabs
                            value={currentHash}
                            sx={{
                                height: APPBAR_H,
                                '& .MuiTabs-indicator': { display: 'none' },
                                '& .MuiTab-root': {
                                    px: 1,
                                    minHeight: APPBAR_H,
                                    minWidth: 60,
                                    borderRadius: 0.5,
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
                    )}
                </Box>

                {/* Right side */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
                    <Box
                        onClick={onToggleMode}
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 0.5,
                            px: 1,
                            py: 0.5,
                            borderRadius: 0.75,
                            cursor: 'pointer',
                            bgcolor: mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)',
                            border: `1px solid ${mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)'}`,
                            transition: 'all 0.2s ease',
                            '&:hover': {
                                bgcolor: mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)',
                                borderColor: mode === 'dark' ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.15)',
                            }
                        }}
                    >
                        {mode === 'dark' ? (
                            <LightModeIcon sx={{ fontSize: 16, color: theme.palette.warning.light }} />
                        ) : (
                            <DarkModeIcon sx={{ fontSize: 16, color: theme.palette.primary.main }} />
                        )}
                        <Typography sx={{
                            fontSize: '0.6rem',
                            fontWeight: 600,
                            color: mode === 'dark' ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.6)',
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em',
                            display: { xs: 'none', sm: 'block' }
                        }}>
                            {mode === 'dark' ? 'LIGHT' : 'DARK'}
                        </Typography>
                    </Box>

                    <Box sx={{
                        display: { xs: 'none', md: 'flex' },
                        alignItems: 'center', gap: 0.6, px: 1.1, py: 0.4, borderRadius: 0.5,
                        bgcolor: activeCluster ? alpha(theme.palette.success.main, 0.07) : alpha(theme.palette.error.main, 0.07),
                        border: `1px solid ${activeCluster ? alpha(theme.palette.success.main, 0.22) : alpha(theme.palette.error.main, 0.18)}`,
                    }}>
                        <Box sx={{
                            width: 6, height: 6, borderRadius: '50%',
                            bgcolor: activeCluster ? theme.palette.success.light : theme.palette.error.light,
                            animation: activeCluster ? 'pulse 2s infinite' : 'none',
                            '@keyframes pulse': { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.45 } }
                        }} />
                        <Typography sx={{
                            fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.07em',
                            textTransform: 'uppercase', color: activeCluster ? '#34D399' : '#F87171',
                            maxWidth: 88, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                        }}>
                            {activeCluster ? activeCluster.name.toUpperCase() : 'OFFLINE'}
                        </Typography>
                    </Box>
                </Box>
            </Toolbar>
        </AppBar>
    );
};
