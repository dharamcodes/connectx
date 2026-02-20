import React, { useState, useMemo, useEffect } from 'react';
import {
    ThemeProvider,
    createTheme,
    CssBaseline,
    Box,
    AppBar,
    Toolbar,
    Typography,
    IconButton,
    Tabs,
    Tab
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
import { useKafka } from '../store/KafkaContext';

interface MainLayoutProps {
    children: React.ReactNode;
}

const APPBAR_H = 50;

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
    const { activeCluster } = useKafka();
    const [mode, setMode] = useState<'light' | 'dark'>(
        (localStorage.getItem('theme') as 'light' | 'dark') || 'dark'
    );

    useEffect(() => { localStorage.setItem('theme', mode); }, [mode]);

    const theme = useMemo(() => createTheme({
        palette: {
            mode,
            primary: { main: mode === 'dark' ? '#818CF8' : '#4F46E5', light: '#A5B4FC', dark: '#6366F1' },
            secondary: { main: '#5EEAD4', light: '#99F6E4', dark: '#2DD4BF' },
            background: {
                default: mode === 'dark' ? '#0D1117' : '#F1F5F9',
                paper: mode === 'dark' ? '#161B27' : '#FFFFFF',
            },
            text: {
                primary: mode === 'dark' ? '#CBD5E1' : '#1E293B',
                secondary: mode === 'dark' ? '#64748B' : '#64748B',
            },
            divider: mode === 'dark' ? 'rgba(148,163,184,0.08)' : 'rgba(148,163,184,0.2)',
            success: { main: '#34D399', contrastText: '#fff' },
            warning: { main: '#FBBF24', contrastText: '#fff' },
            error: { main: '#F87171', contrastText: '#fff' },
            info: { main: '#38BDF8', contrastText: '#fff' },
        },
        shape: { borderRadius: 8 },
        components: {
            MuiCssBaseline: {
                styleOverrides: {
                    '@import': "url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap')",
                    html: { height: '100%', overflow: 'hidden' },
                    body: { height: '100%', overflow: 'hidden', margin: 0 },
                    '#root': { height: '100%' },
                    '*::-webkit-scrollbar': { width: '4px', height: '4px' },
                    '*::-webkit-scrollbar-thumb': {
                        backgroundColor: mode === 'dark' ? 'rgba(148,163,184,0.18)' : 'rgba(100,116,139,0.22)',
                        borderRadius: '4px',
                    },
                    '*::-webkit-scrollbar-track': { backgroundColor: 'transparent' },
                }
            },
            MuiAppBar: {
                styleOverrides: {
                    root: {
                        backgroundColor: mode === 'dark' ? '#0B0F19' : '#FFFFFF',
                        backgroundImage: 'none',
                        boxShadow: 'none',
                        borderBottom: `1px solid ${mode === 'dark' ? 'rgba(148,163,184,0.08)' : 'rgba(148,163,184,0.2)'}`,
                        height: APPBAR_H,
                    }
                }
            },
            MuiToolbar: {
                styleOverrides: {
                    root: { '@media (min-width: 600px)': { minHeight: APPBAR_H } }
                }
            },
            MuiDialog: {
                styleOverrides: {
                    paper: {
                        backgroundColor: mode === 'dark' ? '#161B27' : '#FFFFFF',
                        backgroundImage: 'none',
                        border: `1px solid ${mode === 'dark' ? 'rgba(148,163,184,0.1)' : 'rgba(148,163,184,0.2)'}`,
                        boxShadow: mode === 'dark' ? '0 20px 60px rgba(0,0,0,0.6)' : '0 20px 60px rgba(15,23,42,0.12)',
                    }
                }
            },
            MuiDialogTitle: {
                styleOverrides: {
                    root: {
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                        fontWeight: 700,
                        fontSize: '0.8rem',
                        color: mode === 'dark' ? '#818CF8' : '#4F46E5',
                    }
                }
            },
            MuiCard: {
                styleOverrides: {
                    root: {
                        backgroundImage: 'none',
                        backgroundColor: mode === 'dark' ? '#161B27' : '#FFFFFF',
                        border: `1px solid ${mode === 'dark' ? 'rgba(148,163,184,0.08)' : 'rgba(148,163,184,0.18)'}`,
                        boxShadow: mode === 'dark'
                            ? '0 1px 3px rgba(0,0,0,0.3)'
                            : '0 1px 3px rgba(15,23,42,0.06)',
                        transition: 'border-color 0.15s, box-shadow 0.15s',
                        '&:hover': {
                            borderColor: mode === 'dark' ? 'rgba(129,140,248,0.2)' : 'rgba(79,70,229,0.2)',
                            boxShadow: mode === 'dark'
                                ? '0 4px 12px rgba(0,0,0,0.4)'
                                : '0 4px 12px rgba(15,23,42,0.09)',
                        }
                    }
                }
            },
            MuiCardContent: {
                styleOverrides: {
                    root: {
                        padding: '12px !important',
                        '&:last-child': { paddingBottom: '12px !important' },
                    }
                }
            },
            MuiButton: {
                styleOverrides: {
                    root: {
                        textTransform: 'uppercase',
                        fontWeight: 700,
                        letterSpacing: '0.05em',
                        borderRadius: 6,
                        boxShadow: 'none',
                        fontSize: '0.72rem',
                        '&:hover': { boxShadow: 'none' },
                    },
                    containedPrimary: {
                        backgroundColor: mode === 'dark' ? '#6366F1' : '#4F46E5',
                        '&:hover': { backgroundColor: mode === 'dark' ? '#4F46E5' : '#3730A3' },
                    }
                }
            },
            MuiTab: {
                styleOverrides: {
                    root: {
                        textTransform: 'uppercase',
                        fontWeight: 600,
                        letterSpacing: '0.06em',
                        minHeight: APPBAR_H,
                        fontSize: '0.67rem',
                        color: mode === 'dark' ? '#475569' : '#94A3B8',
                        transition: 'color 0.15s',
                        '&.Mui-selected': {
                            color: mode === 'dark' ? '#CBD5E1' : '#1E293B',
                        }
                    }
                }
            },
            MuiTableCell: {
                styleOverrides: {
                    head: {
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                        fontWeight: 700,
                        fontSize: '0.65rem',
                        color: mode === 'dark' ? '#818CF8' : '#4F46E5',
                        padding: '8px 12px',
                    },
                    body: {
                        fontSize: '0.8rem',
                        padding: '7px 12px',
                    }
                }
            },
            MuiTableRow: {
                styleOverrides: {
                    root: {
                        '&:hover': {
                            backgroundColor: mode === 'dark' ? 'rgba(129,140,248,0.04)' : 'rgba(79,70,229,0.03)',
                        }
                    }
                }
            },
            MuiChip: {
                styleOverrides: {
                    root: {
                        fontSize: '0.68rem',
                        fontWeight: 600,
                        height: 22,
                    }
                }
            },
            MuiTextField: {
                defaultProps: { size: 'small' }
            },
        },
        typography: {
            fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
            h5: { fontWeight: 700, fontSize: '1rem', letterSpacing: '0.03em', textTransform: 'uppercase' as const },
            h6: { fontWeight: 700, fontSize: '0.9rem', letterSpacing: '0.03em', textTransform: 'uppercase' as const },
            subtitle1: { fontWeight: 600, fontSize: '0.82rem', textTransform: 'uppercase' as const, letterSpacing: '0.03em' },
            subtitle2: { fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase' as const, letterSpacing: '0.04em' },
            body1: { fontSize: '0.85rem', lineHeight: 1.6 },
            body2: { fontSize: '0.8rem', lineHeight: 1.55 },
            caption: { fontSize: '0.72rem', lineHeight: 1.4 },
            button: { fontWeight: 700, fontSize: '0.72rem' },
        }
    }), [mode]);

    const currentHash = window.location.hash.replace('#', '') || 'clusters';

    const tabs = [
        { value: 'clusters', label: 'Clusters', icon: <ConnectIcon sx={{ fontSize: 13 }} />, color: '#38BDF8' },
        { value: 'producers', label: 'Producers', icon: <PublisherIcon sx={{ fontSize: 13 }} />, color: '#FBBF24' },
        { value: 'consumers', label: 'Consumers', icon: <ConsumersIcon sx={{ fontSize: 13 }} />, color: '#34D399' },
        { value: 'monitor', label: 'Monitor', icon: <DashboardIcon sx={{ fontSize: 13 }} />, color: mode === 'dark' ? '#818CF8' : '#4F46E5' },
    ];

    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>

                {/* AppBar */}
                <AppBar position="fixed" sx={{ zIndex: (t) => t.zIndex.drawer + 1 }}>
                    <Toolbar sx={{ px: { xs: 1.5, sm: 2 }, height: APPBAR_H, minHeight: APPBAR_H, justifyContent: 'space-between', gap: 1 }}>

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
                                <Typography sx={{
                                    fontWeight: 800, fontSize: '0.95rem', letterSpacing: '-0.02em',
                                    textTransform: 'none', color: 'text.primary', lineHeight: 1.1,
                                }}>
                                    ConnectX
                                </Typography>
                                <Typography sx={{
                                    fontSize: '0.52rem', fontWeight: 700, letterSpacing: '0.14em',
                                    textTransform: 'uppercase', color: 'primary.main', lineHeight: 1, display: 'block',
                                }}>
                                    Kafka Studio
                                </Typography>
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
                                        px: { xs: 0.75, sm: 1.5 },
                                        minHeight: APPBAR_H,
                                        minWidth: { xs: 'auto', sm: 70 },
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
                                        icon={
                                            <Box sx={{ color: currentHash === tab.value ? tab.color : 'inherit', display: 'flex' }}>
                                                {tab.icon}
                                            </Box>
                                        }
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
                                                }}>
                                                    {tab.label}
                                                </Typography>
                                                {/* Active underline bar */}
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
                            <IconButton onClick={() => setMode(m => m === 'dark' ? 'light' : 'dark')} size="small" sx={{
                                width: 28, height: 28, borderRadius: 1,
                                color: 'text.secondary',
                                border: `1px solid ${mode === 'dark' ? 'rgba(148,163,184,0.12)' : 'rgba(148,163,184,0.25)'}`,
                                '&:hover': { color: 'primary.main', borderColor: 'primary.main', bgcolor: 'transparent' }
                            }}>
                                {mode === 'dark'
                                    ? <LightModeIcon sx={{ fontSize: 14 }} />
                                    : <DarkModeIcon sx={{ fontSize: 14 }} />}
                            </IconButton>

                            {/* Status pill */}
                            <Box sx={{
                                display: { xs: 'none', md: 'flex' },
                                alignItems: 'center', gap: 0.6,
                                px: 1.1, py: 0.4, borderRadius: 1,
                                bgcolor: activeCluster ? 'rgba(52,211,153,0.07)' : 'rgba(248,113,113,0.07)',
                                border: `1px solid ${activeCluster ? 'rgba(52,211,153,0.22)' : 'rgba(248,113,113,0.18)'}`,
                            }}>
                                <Box sx={{
                                    width: 6, height: 6, borderRadius: '50%',
                                    bgcolor: activeCluster ? '#34D399' : '#F87171',
                                    animation: activeCluster ? 'pulse 2s infinite' : 'none',
                                    '@keyframes pulse': {
                                        '0%,100%': { opacity: 1 }, '50%': { opacity: 0.45 }
                                    }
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

                {/* Page content */}
                <Box sx={{ flex: 1, pt: `${APPBAR_H}px`, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                    <Box component="main" sx={{ flexGrow: 1, width: '100%', height: '100%', overflow: 'hidden', bgcolor: 'background.default' }}>
                        {children}
                    </Box>
                </Box>
            </Box>
        </ThemeProvider>
    );
};

export default MainLayout;
