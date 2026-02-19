import React, { useState, useMemo, useEffect } from 'react';
import {
    ThemeProvider,
    createTheme,
    CssBaseline,
    Box,
    AppBar,
    Toolbar,
    Typography,
    IconButton
} from '@mui/material';
import {
    Brightness4 as DarkModeIcon,
    Brightness7 as LightModeIcon,
    Hub as LogoIcon,
    Dashboard as DashboardIcon,
    SwapHoriz as ConnectIcon,
    Search as BrowserIcon
} from '@mui/icons-material';
import { Tabs, Tab, alpha } from '@mui/material';
import { useKafka } from '../store/KafkaContext';

interface MainLayoutProps {
    children: React.ReactNode;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
    const { activeCluster } = useKafka();
    const [mode, setMode] = useState<'light' | 'dark'>(
        (localStorage.getItem('theme') as 'light' | 'dark') || 'dark'
    );

    useEffect(() => {
        localStorage.setItem('theme', mode);
    }, [mode]);

    const theme = useMemo(() => createTheme({
        palette: {
            mode,
            primary: {
                // Steel Blue / Slate Blue - Soothing and Professional
                main: '#546E7A',
                light: '#78909C',
                dark: '#37474F',
            },
            secondary: {
                main: '#78909C',
                light: '#B0BEC5',
                dark: '#455A64',
            },
            background: {
                // Light: Soothing Gray-ish | Dark: Deep Slate
                default: mode === 'dark' ? '#0F172A' : '#ECEFF1',
                paper: mode === 'dark' ? '#1E293B' : '#FFFFFF',
            },
            text: {
                primary: mode === 'dark' ? '#F1F5F9' : '#334155', // Slate 100 / Slate 700
                secondary: mode === 'dark' ? '#94A3B8' : '#64748B', // Slate 400 / Slate 500
            },
            divider: mode === 'dark' ? 'rgba(148, 163, 184, 0.1)' : 'rgba(51, 65, 85, 0.08)',
            success: {
                main: '#10B981', // Emerald
                contrastText: '#fff'
            },
            warning: {
                main: '#F59E0B',
                contrastText: '#fff'
            },
            error: {
                main: '#EF4444',
                contrastText: '#fff'
            },
            info: {
                main: '#3B82F6',
                contrastText: '#fff'
            }
        },
        shape: {
            borderRadius: 6, // Reduced for "compact" professional feel
        },
        components: {
            MuiCssBaseline: {
                styleOverrides: {
                    html: {
                        height: '100%',
                        overflow: 'hidden',
                    },
                    body: {
                        height: '100%',
                        overflow: 'hidden',
                        margin: 0,
                        backgroundColor: mode === 'dark' ? '#0F172A' : '#ECEFF1',
                    },
                    '#root': {
                        height: '100%',
                    },
                    '*::-webkit-scrollbar': {
                        width: '6px',
                        height: '6px',
                    },
                    '*::-webkit-scrollbar-thumb': {
                        backgroundColor: mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
                        borderRadius: '4px',
                    },
                    '*::-webkit-scrollbar-track': {
                        backgroundColor: 'transparent',
                    }
                }
            },
            MuiAppBar: {
                styleOverrides: {
                    root: {
                        backgroundColor: mode === 'dark' ? '#1E293B' : '#FFFFFF',
                        color: mode === 'dark' ? '#F1F5F9' : '#334155',
                        backgroundImage: 'none',
                        boxShadow: 'none',
                        borderBottom: `1px solid ${mode === 'dark' ? 'rgba(148, 163, 184, 0.1)' : 'rgba(51, 65, 85, 0.08)'}`,
                        height: 56, // Compact
                    }
                }
            },
            MuiToolbar: {
                styleOverrides: {
                    root: {
                        '@media (min-width: 600px)': {
                            minHeight: 56, // Compact
                        }
                    }
                }
            },
            MuiDialog: {
                styleOverrides: {
                    paper: {
                        backgroundColor: mode === 'dark' ? '#1E293B' : '#FFFFFF',
                        backgroundImage: 'none',
                        border: `1px solid ${mode === 'dark' ? 'rgba(148, 163, 184, 0.1)' : 'rgba(51, 65, 85, 0.1)'}`,
                        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
                    }
                }
            },
            MuiCard: {
                styleOverrides: {
                    root: {
                        backgroundImage: 'none',
                        // Matte finish: weak shadow, subtle border
                        boxShadow: mode === 'dark' ? 'none' : '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
                        border: `1px solid ${mode === 'dark' ? 'rgba(148, 163, 184, 0.1)' : 'rgba(51, 65, 85, 0.08)'}`,
                        backgroundColor: mode === 'dark' ? '#1E293B' : '#FFFFFF',
                    }
                }
            },
            MuiButton: {
                styleOverrides: {
                    root: {
                        textTransform: 'none',
                        fontWeight: 600,
                        borderRadius: 6,
                        boxShadow: 'none',
                        '&:hover': {
                            boxShadow: 'none',
                        }
                    },
                    containedPrimary: {
                        backgroundColor: '#546E7A', // Custom primary
                        '&:hover': {
                            backgroundColor: '#455A64',
                        }
                    }
                }
            },
            MuiTab: {
                styleOverrides: {
                    root: {
                        textTransform: 'none',
                        fontWeight: 600,
                        minHeight: 56,
                        color: mode === 'dark' ? '#94A3B8' : '#64748B',
                        '&.Mui-selected': {
                            color: mode === 'dark' ? '#F1F5F9' : '#334155',
                        }
                    }
                }
            }
        },
        typography: {
            fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
            h1: { fontWeight: 700 },
            h2: { fontWeight: 700 },
            h3: { fontWeight: 600 },
            h4: { fontWeight: 600 },
            h5: { fontWeight: 600 },
            h6: { fontWeight: 600 },
            button: { fontWeight: 600 },
            subtitle1: { fontWeight: 500 },
            subtitle2: { fontWeight: 600 },
            body1: { fontSize: '0.925rem', lineHeight: 1.5 },
            body2: { fontSize: '0.875rem', lineHeight: 1.43 },
        }
    }), [mode]);

    const toggleColorMode = () => {
        setMode((prevMode) => (prevMode === 'light' ? 'dark' : 'light'));
    };

    // Strip hash for tab selection
    const currentHash = window.location.hash.replace('#', '') || 'dashboard';

    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
                <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
                    <Toolbar sx={{ justifyContent: 'space-between', px: 2 }}>
                        {/* Section 1: Logo (Left) */}
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexShrink: 0 }}>
                            <LogoIcon sx={{ fontSize: 28, color: mode === 'dark' ? '#F1F5F9' : '#334155' }} />
                            <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
                                <Typography variant="h6" noWrap component="div" sx={{
                                    fontWeight: 700,
                                    letterSpacing: '-0.02em',
                                    lineHeight: 1,
                                    fontSize: '1.1rem',
                                    color: 'text.primary'
                                }}>
                                    ConnectX
                                </Typography>
                            </Box>
                        </Box>

                        {/* Section 2: Navigation (Center) */}
                        <Box sx={{ flexGrow: 1, display: 'flex', justifyContent: 'center' }}>
                            <Tabs
                                value={currentHash}
                                sx={{
                                    height: 56,
                                    '& .MuiTabs-indicator': {
                                        height: 3,
                                        borderRadius: '3px 3px 0 0',
                                        bgcolor: 'primary.main', // Solid color, no gradient
                                    },
                                    '& .MuiTab-root': {
                                        px: 2,
                                        minHeight: 56,
                                        mx: 0.5,
                                        transition: 'all 0.2s',
                                        '&:hover': {
                                            color: 'text.primary',
                                            bgcolor: alpha(theme.palette.text.primary, 0.04),
                                        }
                                    }
                                }}
                            >
                                <Tab component="a" href="#dashboard" value="dashboard" icon={<DashboardIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="Dashboard" />
                                <Tab component="a" href="#connection" value="connection" icon={<ConnectIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="Connection" />
                                <Tab component="a" href="#consumers" value="consumers" icon={<ConnectIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="Consumers" />
                                <Tab component="a" href="#publisher" value="publisher" icon={<BrowserIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="Publisher" />
                            </Tabs>
                        </Box>

                        {/* Section 3: Actions (Right) */}
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0, justifyContent: 'flex-end' }}>
                            <IconButton
                                onClick={toggleColorMode}
                                size="small"
                                sx={{
                                    color: 'text.secondary',
                                    bgcolor: 'transparent',
                                    '&:hover': { color: 'text.primary', bgcolor: 'action.hover' }
                                }}
                            >
                                {mode === 'dark' ? <LightModeIcon fontSize="small" /> : <DarkModeIcon fontSize="small" />}
                            </IconButton>

                            <Box sx={{
                                display: { xs: 'none', md: 'flex' },
                                alignItems: 'center',
                                gap: 1,
                                ml: 1.5,
                                px: 1.5,
                                py: 0.5,
                                bgcolor: activeCluster
                                    ? alpha(theme.palette.primary.main, 0.1)
                                    : alpha(theme.palette.error.main, 0.1),
                                borderRadius: 6,
                                border: `1px solid ${activeCluster ? alpha(theme.palette.primary.main, 0.2) : alpha(theme.palette.error.main, 0.2)}`
                            }}>
                                <Box sx={{
                                    width: 6,
                                    height: 6,
                                    borderRadius: '50%',
                                    bgcolor: activeCluster ? 'primary.main' : 'error.main'
                                }} />
                                <Typography variant="caption" sx={{
                                    color: activeCluster ? 'primary.main' : 'error.main',
                                    fontWeight: 700,
                                    fontSize: '0.7rem',
                                    textTransform: 'uppercase'
                                }}>
                                    {activeCluster ? activeCluster.name : 'Disconnected'}
                                </Typography>
                            </Box>
                        </Box>
                    </Toolbar>
                </AppBar>

                <Box sx={{ display: 'flex', flex: 1, pt: '56px', overflow: 'hidden', flexDirection: 'column' }}>
                    <Box component="main" sx={{ flexGrow: 1, width: '100%', height: '100%', overflow: 'hidden', bgcolor: 'background.default' }}>
                        {children}
                    </Box>
                </Box>
            </Box>
        </ThemeProvider>
    );
};

export default MainLayout;
