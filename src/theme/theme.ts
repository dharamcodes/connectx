import { createTheme } from '@mui/material/styles';

export const getTheme = (mode: 'light' | 'dark') => createTheme({
    palette: {
        mode,
        primary: {
            main: mode === 'dark' ? '#6366f1' : '#4f46e5',
            light: mode === 'dark' ? '#818cf8' : '#818cf8',
            dark: mode === 'dark' ? '#4338ca' : '#3730a3',
            contrastText: '#ffffff'
        },
        secondary: {
            main: mode === 'dark' ? '#10b981' : '#059669',
            light: mode === 'dark' ? '#34d399' : '#34d399',
            dark: mode === 'dark' ? '#047857' : '#065f46',
            contrastText: '#ffffff'
        },
        background: {
            default: mode === 'dark' ? '#0f0f14' : '#f4f4f8',
            paper: mode === 'dark' ? '#18181f' : '#ffffff',
        },
        text: {
            primary: mode === 'dark' ? '#f1f5f9' : '#0f172a',
            secondary: mode === 'dark' ? '#94a3b8' : '#475569',
        },
        divider: mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)',
        success: {
            main: '#10b981',
            light: '#34d399',
            contrastText: '#ffffff'
        },
        warning: {
            main: '#f59e0b',
            light: '#fbbf24',
            contrastText: '#ffffff'
        },
        error: {
            main: '#ef4444',
            light: '#f87171',
            contrastText: '#ffffff'
        },
        info: {
            main: '#3b82f6',
            light: '#60a5fa',
            contrastText: '#ffffff'
        },
    },
    shape: { borderRadius: 6 },
    transitions: {
        duration: {
            shortest: 100,
            shorter: 150,
            short: 200,
            standard: 250,
            complex: 350,
            enteringScreen: 200,
            leavingScreen: 150,
        }
    },
    components: {
        MuiCssBaseline: {
            styleOverrides: {
                html: { height: '100%', overflow: 'hidden', WebkitFontSmoothing: 'antialiased', MozOsxFontSmoothing: 'grayscale' },
                body: {
                    height: '100%',
                    overflow: 'hidden',
                    margin: 0,
                    fontFamily: '"Inter", "Roboto", "Helvetica Neue", "Arial", sans-serif',
                    fontWeight: 400,
                    letterSpacing: '-0.005em',
                    lineHeight: 1.6,
                    backgroundColor: mode === 'dark' ? '#0f0f14' : '#f4f4f8',
                },
                '#root': { height: '100%' },
                '*': {
                    scrollbarWidth: 'thin',
                    scrollbarColor: `${mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)'} transparent`,
                },
                '*:hover': {
                    scrollbarColor: `${mode === 'dark' ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.15)'} transparent`,
                },
                '*::-webkit-scrollbar': { width: '5px', height: '5px' },
                '*::-webkit-scrollbar-thumb': {
                    backgroundColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)',
                    borderRadius: '10px',
                    transition: 'background-color 0.2s',
                },
                '*:hover::-webkit-scrollbar-thumb': {
                    backgroundColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.18)' : 'rgba(0, 0, 0, 0.18)',
                },
                '*::-webkit-scrollbar-thumb:hover': {
                    backgroundColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.3)',
                },
                '*::-webkit-scrollbar-track': { backgroundColor: 'transparent' },
                '*::-webkit-scrollbar-corner': { backgroundColor: 'transparent' },
            }
        },
        MuiAppBar: {
            styleOverrides: {
                root: {
                    backgroundColor: mode === 'dark' ? '#18181f' : '#ffffff',
                    backgroundImage: 'none',
                    boxShadow: 'none',
                    borderBottom: `1px solid ${mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)'}`,
                    height: 50,
                }
            }
        },
        MuiDialog: {
            styleOverrides: {
                paper: {
                    backgroundColor: mode === 'dark' ? '#1c1c26' : '#ffffff',
                    backgroundImage: 'none',
                    border: `1px solid ${mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)'}`,
                    boxShadow: mode === 'dark' ? '0 24px 64px rgba(0, 0, 0, 0.7)' : '0 24px 64px rgba(0, 0, 0, 0.12)',
                    borderRadius: 12,
                }
            }
        },
        MuiCard: {
            styleOverrides: {
                root: {
                    backgroundImage: 'none',
                    backgroundColor: mode === 'dark' ? '#18181f' : '#ffffff',
                    border: `1px solid ${mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)'}`,
                    boxShadow: 'none',
                    borderRadius: 10,
                    transition: 'border-color 0.2s, box-shadow 0.2s',
                }
            }
        },
        MuiButton: {
            styleOverrides: {
                root: {
                    textTransform: 'none',
                    fontWeight: 600,
                    borderRadius: 6,
                    fontSize: '0.875rem',
                    letterSpacing: '-0.01em',
                    boxShadow: 'none',
                    transition: 'all 0.15s ease',
                    '&:hover': { boxShadow: 'none' },
                    '&:active': { transform: 'scale(0.98)' },
                },
                containedPrimary: {
                    boxShadow: 'none',
                    '&:hover': { boxShadow: 'none' },
                },
                outlined: {
                    borderWidth: '1px !important',
                    borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.18)',
                }
            }
        },
        MuiIconButton: {
            styleOverrides: {
                root: {
                    transition: 'all 0.15s ease',
                    '&:active': { transform: 'scale(0.92)' },
                }
            }
        },
        MuiTableCell: {
            styleOverrides: {
                head: {
                    fontWeight: 700,
                    fontSize: '0.7rem',
                    letterSpacing: '0.05em',
                    textTransform: 'uppercase',
                    color: mode === 'dark' ? '#94a3b8' : '#64748b',
                    padding: '9px 12px',
                    borderBottom: `1px solid ${mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)'}`,
                    backgroundColor: mode === 'dark' ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)',
                    whiteSpace: 'nowrap',
                },
                body: {
                    fontSize: '0.82rem',
                    padding: '9px 12px',
                    color: mode === 'dark' ? '#e2e8f0' : '#1e293b',
                    borderBottom: `1px solid ${mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)'}`,
                }
            }
        },
        MuiTableRow: {
            styleOverrides: {
                root: {
                    transition: 'background-color 0.1s',
                    '&:last-child td': { borderBottom: 0 },
                    '&:hover': { backgroundColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.025)' }
                }
            }
        },
        MuiChip: {
            styleOverrides: {
                root: {
                    fontSize: '0.7rem',
                    fontWeight: 600,
                    borderRadius: 6,
                    letterSpacing: '0.02em',
                },
            }
        },
        MuiTextField: {
            defaultProps: {
                size: 'small',
                inputProps: {
                    autoCapitalize: 'none',
                    autoCorrect: 'off',
                    autoComplete: 'off',
                    spellCheck: false,
                },
            },
            styleOverrides: {
                root: {
                    '& .MuiOutlinedInput-root': {
                        borderRadius: 6,
                        fontSize: '0.875rem',
                        transition: 'box-shadow 0.15s',
                        '&.Mui-focused': {
                            boxShadow: `0 0 0 3px ${mode === 'dark' ? 'rgba(99,102,241,0.18)' : 'rgba(79,70,229,0.12)'}`,
                        }
                    }
                }
            }
        },
        MuiFormControl: { defaultProps: { size: 'small' } },
        MuiSelect: { defaultProps: { size: 'small' } },
        MuiTooltip: {
            defaultProps: { arrow: true },
            styleOverrides: {
                tooltip: {
                    fontSize: '0.7rem',
                    fontWeight: 600,
                    borderRadius: 6,
                    backgroundColor: mode === 'dark' ? 'rgba(12,12,18,0.95)' : 'rgba(15,23,42,0.92)',
                    padding: '5px 10px',
                },
                arrow: {
                    color: mode === 'dark' ? 'rgba(12,12,18,0.95)' : 'rgba(15,23,42,0.92)',
                }
            }
        },
        MuiAlert: {
            styleOverrides: {
                root: { borderRadius: 8, fontSize: '0.83rem' }
            }
        },
        MuiLinearProgress: {
            styleOverrides: {
                root: { borderRadius: 4 }
            }
        }
    },
    typography: {
        fontFamily: '"Inter", "Roboto", "Helvetica Neue", "Arial", sans-serif',
        h1: { fontWeight: 800, fontSize: '2.5rem', letterSpacing: '-0.04em' },
        h2: { fontWeight: 800, fontSize: '2rem', letterSpacing: '-0.03em' },
        h3: { fontWeight: 700, fontSize: '1.75rem', letterSpacing: '-0.02em' },
        h4: { fontWeight: 700, fontSize: '1.5rem', letterSpacing: '-0.02em' },
        h5: { fontWeight: 700, fontSize: '1.25rem', letterSpacing: '-0.015em' },
        h6: { fontWeight: 700, fontSize: '1rem', letterSpacing: '-0.01em' },
        subtitle1: { fontWeight: 500, fontSize: '1rem', letterSpacing: '-0.005em' },
        subtitle2: { fontWeight: 500, fontSize: '0.875rem' },
        body1: { fontSize: '0.9rem', lineHeight: 1.65 },
        body2: { fontSize: '0.825rem', lineHeight: 1.55 },
        caption: { fontSize: '0.72rem', fontWeight: 500, letterSpacing: '0.01em' },
        overline: { fontWeight: 700, fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.08em' },
    }
});

export const CHART_COLORS = {
    throughput: '#6366f1',
    latency: '#10b981',
    errors: '#ef4444',
    warning: '#f59e0b',
    info: '#3b82f6',
};

export const STATUS_COLORS = {
    healthy: '#10b981',
    degraded: '#f59e0b',
    critical: '#ef4444',
    unknown: '#64748b',
};
