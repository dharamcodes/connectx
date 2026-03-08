import { createTheme } from '@mui/material/styles';

export const getTheme = (mode: 'light' | 'dark') => createTheme({
    palette: {
        mode,
        primary: {
            main: mode === 'dark' ? '#9f8cf0' : '#4f46e5', // Soothing lavender in dark, deep indigo in light
            light: mode === 'dark' ? '#c4b5fd' : '#818cf8',
            dark: mode === 'dark' ? '#7c3aed' : '#3730a3',
            contrastText: '#ffffff'
        },
        secondary: {
            main: mode === 'dark' ? '#2dd4bf' : '#0d9488', // Calming teal
            light: mode === 'dark' ? '#5eead4' : '#14b8a6',
            dark: mode === 'dark' ? '#0f766e' : '#0d9488',
            contrastText: '#ffffff'
        },
        background: {
            default: mode === 'dark' ? '#0b0e14' : '#f8fafc', // Deep slate vs very soft blue-white
            paper: mode === 'dark' ? '#151921' : '#ffffff',   // Subtle elevation
        },
        text: {
            primary: mode === 'dark' ? '#f1f5f9' : '#0f172a',
            secondary: mode === 'dark' ? '#94a3b8' : '#64748b',
        },
        divider: mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)',
        success: {
            main: '#10b981',
            light: '#34d399',
            dark: '#059669',
            contrastText: '#ffffff'
        },
        warning: {
            main: '#f59e0b',
            light: '#fbbf24',
            dark: '#d97706',
            contrastText: '#ffffff'
        },
        error: {
            main: '#f43f5e', // Soothing rose
            light: '#fb7185',
            dark: '#e11d48',
            contrastText: '#ffffff'
        },
        info: {
            main: '#3b82f6',
            light: '#60a5fa',
            dark: '#2563eb',
            contrastText: '#ffffff'
        },
    },
    shape: { borderRadius: 4 },
    components: {
        MuiCssBaseline: {
            styleOverrides: {
                html: { height: '100%', overflow: 'hidden', WebkitFontSmoothing: 'antialiased' },
                body: {
                    height: '100%',
                    overflow: 'hidden',
                    margin: 0,
                    fontFamily: '"Inter", "Outfit", sans-serif',
                    fontWeight: 400,
                    letterSpacing: '-0.011em',
                    lineHeight: 1.5,
                    backgroundColor: mode === 'dark' ? '#0b0e14' : '#f8fafc',
                },
                '#root': { height: '100%' },
                '*::-webkit-scrollbar': { width: '6px', height: '6px' },
                '*::-webkit-scrollbar-thumb': {
                    backgroundColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.12)',
                    borderRadius: '4px',
                    '&:hover': {
                        backgroundColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.2)',
                    }
                },
                '*::-webkit-scrollbar-track': { backgroundColor: 'transparent' },
            }
        },
        MuiAppBar: {
            styleOverrides: {
                root: {
                    backgroundColor: mode === 'dark' ? 'rgba(11, 14, 20, 0.72)' : 'rgba(255, 255, 255, 0.8)',
                    backdropFilter: 'blur(12px)',
                    WebkitBackdropFilter: 'blur(12px)',
                    backgroundImage: 'none',
                    boxShadow: 'none',
                    borderBottom: `1px solid ${mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'}`,
                    height: 52,
                }
            }
        },
        MuiDialog: {
            styleOverrides: {
                paper: {
                    backgroundColor: mode === 'dark' ? '#151921' : '#ffffff',
                    backgroundImage: 'none',
                    border: `1px solid ${mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)'}`,
                    boxShadow: mode === 'dark' ? '0 24px 64px -12px rgba(0, 0, 0, 0.7)' : '0 24px 64px -12px rgba(0, 0, 0, 0.12)',
                    borderRadius: 6,
                }
            }
        },
        MuiCard: {
            styleOverrides: {
                root: {
                    backgroundImage: 'none',
                    backgroundColor: mode === 'dark' ? '#151921' : '#ffffff',
                    border: `1px solid ${mode === 'dark' ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.05)'}`,
                    boxShadow: mode === 'dark'
                        ? '0 4px 12px rgba(0, 0, 0, 0.25)'
                        : '0 2px 8px rgba(0, 0, 0, 0.04)',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    borderRadius: 6,
                    '&:hover': {
                        borderColor: mode === 'dark' ? 'rgba(159, 140, 240, 0.25)' : 'rgba(79, 70, 229, 0.15)',
                        boxShadow: mode === 'dark'
                            ? '0 12px 24px -8px rgba(0, 0, 0, 0.4)'
                            : '0 8px 20px -8px rgba(0, 0, 0, 0.08)',
                    }
                }
            }
        },
        MuiCardContent: {
            styleOverrides: {
                root: {
                    padding: '16px !important',
                    '&:last-child': { paddingBottom: '16px !important' },
                }
            }
        },
        MuiButton: {
            styleOverrides: {
                root: {
                    textTransform: 'none',
                    fontWeight: 700,
                    letterSpacing: '-0.01em',
                    borderRadius: 4,
                    fontSize: '0.82rem',
                    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                    '&:hover': { transform: 'translateY(-1px)' },
                    '&:active': { transform: 'translateY(0)' },
                },
                containedPrimary: {
                    boxShadow: mode === 'dark' ? '0 8px 16px -4px rgba(159, 140, 240, 0.3)' : '0 8px 16px -4px rgba(79, 70, 229, 0.2)',
                    '&:hover': {
                        boxShadow: mode === 'dark' ? '0 12px 24px -6px rgba(159, 140, 240, 0.45)' : '0 12px 24px -6px rgba(79, 70, 229, 0.35)',
                    },
                },
                outlined: {
                    borderWidth: '1.5px !important',
                    borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.12)',
                    '&:hover': {
                        backgroundColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)',
                        borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.2)',
                    }
                }
            }
        },
        MuiTableCell: {
            styleOverrides: {
                head: {
                    fontWeight: 700,
                    fontSize: '0.72rem',
                    color: mode === 'dark' ? '#94a3b8' : '#64748b',
                    padding: '10px 14px',
                    letterSpacing: '0.02em',
                    borderBottom: `1px solid ${mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.06)'}`,
                },
                body: {
                    fontSize: '0.82rem',
                    padding: '10px 14px',
                    color: mode === 'dark' ? '#f1f5f9' : '#1e1b4b',
                    borderBottom: `1px solid ${mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)'}`,
                }
            }
        },
        MuiTableRow: {
            styleOverrides: {
                root: {
                    '&:last-child td': { borderBottom: 0 },
                    '&:hover': { backgroundColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.015)' : 'rgba(0, 0, 0, 0.01)' }
                }
            }
        },
        MuiChip: {
            styleOverrides: {
                root: {
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    borderRadius: 3,
                    height: 24,
                },
                filled: { backgroundColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.06)' }
            }
        },
        MuiTextField: {
            styleOverrides: {
                root: {
                    '& .MuiOutlinedInput-root': {
                        borderRadius: 4,
                        fontSize: '0.85rem',
                        '& fieldset': { borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.12)' },
                        '&:hover fieldset': { borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.25)' : 'rgba(0, 0, 0, 0.2)' },
                        '&.Mui-focused fieldset': { borderWidth: '1.5px' },
                    }
                }
            }
        }
    },
    typography: {
        fontFamily: '"Inter", "Outfit", sans-serif',
        h1: { fontWeight: 800, fontSize: '2.5rem', letterSpacing: '-0.04em' },
        h2: { fontWeight: 800, fontSize: '2rem', letterSpacing: '-0.03em' },
        h3: { fontWeight: 700, fontSize: '1.5rem', letterSpacing: '-0.02em' },
        h4: { fontWeight: 700, fontSize: '1.25rem', letterSpacing: '-0.01em' },
        h6: { fontWeight: 700, fontSize: '0.95rem' },
        subtitle1: { fontWeight: 600, fontSize: '0.9rem' },
        subtitle2: { fontWeight: 600, fontSize: '0.82rem' },
        body1: { fontSize: '0.875rem', lineHeight: 1.6 },
        body2: { fontSize: '0.82rem', lineHeight: 1.5, color: mode === 'dark' ? '#94a3b8' : '#64748b' },
        caption: { fontSize: '0.75rem', fontWeight: 500 },
        overline: { fontWeight: 800, fontSize: '0.68rem', letterSpacing: '0.12em', textTransform: 'uppercase' },
    }
});

export const CHART_COLORS = {
    throughput: '#3B82F6',
    latency: '#10B981',
    errors: '#EF4444',
    warning: '#F59E0B',
    info: '#0EA5E9',
};

export const STATUS_COLORS = {
    healthy: '#10B981',
    degraded: '#F59E0B',
    critical: '#EF4444',
    unknown: '#6B7280',
};
