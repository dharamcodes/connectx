import { createTheme } from '@mui/material/styles';

export const getTheme = (mode: 'light' | 'dark') => createTheme({
    palette: {
        mode,
        primary: {
            main: mode === 'dark' ? '#a78bfa' : '#6366f1', // Soothing lavender in dark, soft indigo in light
            light: mode === 'dark' ? '#c4b5fd' : '#818cf8',
            dark: mode === 'dark' ? '#8b5cf6' : '#4f46e5',
            contrastText: '#ffffff'
        },
        secondary: {
            main: mode === 'dark' ? '#2dd4bf' : '#0d9488', // Calming teal
            light: mode === 'dark' ? '#5eead4' : '#14b8a6',
            dark: mode === 'dark' ? '#14b8a6' : '#0f766e',
            contrastText: '#ffffff'
        },
        background: {
            default: mode === 'dark' ? '#090a0f' : '#f4f5f9', // Very deep gray-violet vs soft cool white
            paper: mode === 'dark' ? '#12141c' : '#ffffff',   // Subtle elevation
        },
        text: {
            primary: mode === 'dark' ? '#f1f5f9' : '#1e293b',
            secondary: mode === 'dark' ? '#94a3b8' : '#64748b',
        },
        divider: mode === 'dark' ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.06)',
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
            main: '#f43f5e', // Soothing rose instead of harsh red
            light: '#fb7185',
            dark: '#e11d48',
            contrastText: '#ffffff'
        },
        info: {
            main: '#0ea5e9',
            light: '#38bdf8',
            dark: '#0284c7',
            contrastText: '#ffffff'
        },
    },
    shape: { borderRadius: 6 },
    components: {
        MuiCssBaseline: {
            styleOverrides: {
                html: { height: '100%', overflow: 'hidden', WebkitFontSmoothing: 'antialiased' },
                body: {
                    height: '100%',
                    overflow: 'hidden',
                    margin: 0,
                    fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                    fontWeight: 400,
                    letterSpacing: '-0.01em',
                    lineHeight: 1.6,
                    backgroundColor: mode === 'dark' ? '#090a0f' : '#f4f5f9',
                },
                '#root': { height: '100%' },
                '*::-webkit-scrollbar': { width: '8px', height: '8px' },
                '*::-webkit-scrollbar-thumb': {
                    backgroundColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.15)',
                    borderRadius: '8px',
                    border: `2px solid ${mode === 'dark' ? '#12141c' : '#ffffff'}`,
                },
                '*::-webkit-scrollbar-thumb:hover': {
                    backgroundColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.25)',
                },
                '*::-webkit-scrollbar-track': { backgroundColor: 'transparent' },
            }
        },
        MuiAppBar: {
            styleOverrides: {
                root: {
                    backgroundColor: mode === 'dark' ? '#090a0f' : '#ffffff',
                    backgroundImage: 'none',
                    boxShadow: 'none',
                    borderBottom: `1px solid ${mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)'}`,
                    height: 52,
                }
            }
        },
        MuiToolbar: {
            styleOverrides: {
                root: { '@media (min-width: 600px)': { minHeight: 52 } }
            }
        },
        MuiDialog: {
            styleOverrides: {
                paper: {
                    backgroundColor: mode === 'dark' ? '#12141c' : '#ffffff',
                    backgroundImage: 'none',
                    border: `1px solid ${mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'}`,
                    boxShadow: mode === 'dark' ? '0 25px 50px -12px rgba(0, 0, 0, 0.8)' : '0 25px 50px -12px rgba(0, 0, 0, 0.1)',
                    borderRadius: 8,
                }
            }
        },
        MuiDialogTitle: {
            styleOverrides: {
                root: {
                    textTransform: 'none',
                    letterSpacing: '-0.01em',
                    fontWeight: 700,
                    fontSize: '1rem',
                    color: mode === 'dark' ? '#f1f5f9' : '#1e293b',
                    padding: '20px 24px',
                }
            }
        },
        MuiDialogContent: {
            styleOverrides: {
                root: {
                    color: mode === 'dark' ? '#e2e8f0' : '#334155',
                    padding: '0 24px 24px',
                }
            }
        },
        MuiCard: {
            styleOverrides: {
                root: {
                    backgroundImage: 'none',
                    backgroundColor: mode === 'dark' ? '#12141c' : '#ffffff',
                    border: `1px solid ${mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.04)'}`,
                    boxShadow: mode === 'dark'
                        ? '0 4px 10px rgba(0, 0, 0, 0.3)'
                        : '0 2px 8px rgba(0, 0, 0, 0.03)',
                    transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                    borderRadius: 16,
                    '&:hover': {
                        borderColor: mode === 'dark' ? 'rgba(167, 139, 250, 0.15)' : 'rgba(99, 102, 241, 0.1)',
                        boxShadow: mode === 'dark'
                            ? '0 8px 16px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(167, 139, 250, 0.05)'
                            : '0 10px 20px rgba(0, 0, 0, 0.04), 0 0 0 1px rgba(99, 102, 241, 0.03)',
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
                    borderRadius: 6,
                    boxShadow: 'none',
                    fontSize: '0.82rem',
                    padding: '8px 24px',
                    transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                    '&:hover': {
                        boxShadow: 'none',
                        transform: 'translateY(-1px)',
                    },
                    '&:active': {
                        transform: 'translateY(0)',
                        transition: 'all 0.1s'
                    },
                },
                containedPrimary: {
                    backgroundColor: mode === 'dark' ? '#8b5cf6' : '#4f46e5',
                    border: '1px solid',
                    borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                    color: '#ffffff',
                    '&:hover': {
                        backgroundColor: mode === 'dark' ? '#7c3aed' : '#4338ca',
                        boxShadow: mode === 'dark'
                            ? '0 8px 20px -6px rgba(139, 92, 246, 0.5)'
                            : '0 8px 20px -6px rgba(79, 70, 229, 0.4)',
                    },
                },
                containedError: {
                    backgroundColor: mode === 'dark' ? '#f43f5e' : '#e11d48',
                    border: '1px solid',
                    borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                    '&:hover': {
                        backgroundColor: mode === 'dark' ? '#e11d48' : '#be123c',
                        boxShadow: mode === 'dark'
                            ? '0 8px 20px -6px rgba(244, 63, 94, 0.5)'
                            : '0 8px 20px -6px rgba(225, 29, 72, 0.4)',
                    }
                },
                containedSuccess: {
                    backgroundColor: mode === 'dark' ? '#10b981' : '#059669',
                    border: '1px solid',
                    borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                    color: '#ffffff',
                    '&:hover': {
                        backgroundColor: mode === 'dark' ? '#059669' : '#047857',
                        boxShadow: mode === 'dark'
                            ? '0 8px 20px -6px rgba(16, 185, 129, 0.4)'
                            : '0 8px 20px -6px rgba(5, 150, 105, 0.3)',
                    }
                },
                outlined: {
                    borderWidth: '2px !important',
                    borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.1)',
                    '&:hover': {
                        background: mode === 'dark' ? 'rgba(255, 255, 255, 0.04)' : 'rgba(0, 0, 0, 0.03)',
                        borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.25)' : 'rgba(0, 0, 0, 0.2)',
                    }
                },
                text: {
                    '&:hover': {
                        background: mode === 'dark' ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)',
                    }
                }
            }
        },
        MuiTab: {
            styleOverrides: {
                root: {
                    textTransform: 'none',
                    fontWeight: 600,
                    letterSpacing: '0',
                    minHeight: 48,
                    fontSize: '0.8rem',
                    color: mode === 'dark' ? '#64748b' : '#94a3b8',
                    transition: 'all 0.2s ease',
                    borderRadius: '4px 4px 0 0',
                    '&.Mui-selected': {
                        color: mode === 'dark' ? '#a78bfa' : '#4f46e5',
                        backgroundColor: mode === 'dark' ? 'rgba(167, 139, 250, 0.05)' : 'rgba(99, 102, 241, 0.04)',
                    },
                    '&:hover:not(.Mui-selected)': {
                        color: mode === 'dark' ? '#e2e8f0' : '#1e293b',
                        backgroundColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.02)' : 'rgba(0, 0, 0, 0.02)',
                    }
                }
            }
        },
        MuiTableCell: {
            styleOverrides: {
                head: {
                    textTransform: 'none',
                    letterSpacing: '0',
                    fontWeight: 700,
                    fontSize: '0.7rem',
                    color: mode === 'dark' ? '#94a3b8' : '#64748b',
                    padding: '12px 16px',
                    backgroundColor: mode === 'dark' ? '#12141c' : '#ffffff',
                    borderBottom: `1px solid ${mode === 'dark' ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.04)'}`,
                },
                body: {
                    fontSize: '0.8rem',
                    padding: '12px 16px',
                    color: mode === 'dark' ? '#f1f5f9' : '#1e293b',
                    borderBottom: `1px solid ${mode === 'dark' ? 'rgba(255, 255, 255, 0.04)' : 'rgba(0, 0, 0, 0.03)'}`,
                }
            }
        },
        MuiTableRow: {
            styleOverrides: {
                root: {
                    transition: 'background-color 0.15s ease',
                    '&:hover': {
                        backgroundColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.02)' : 'rgba(0, 0, 0, 0.015)',
                    }
                }
            }
        },
        MuiChip: {
            styleOverrides: {
                root: {
                    fontSize: '0.7rem',
                    fontWeight: 600,
                    borderRadius: 4,
                    height: 24,
                },
                filled: {
                    backgroundColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.05)',
                }
            }
        },
        MuiTextField: {
            defaultProps: {
                size: 'small',
                autoComplete: 'off',
                inputProps: { autoCapitalize: 'none', spellCheck: 'false' }
            },
            styleOverrides: {
                root: {
                    '& .MuiOutlinedInput-root': {
                        fontSize: '0.85rem',
                        transition: 'all 0.2s',
                        borderRadius: 4,
                        backgroundColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.02)' : '#ffffff',
                        '& fieldset': {
                            borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.12)',
                        },
                        '&:hover fieldset': {
                            borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)',
                        },
                        '&.Mui-focused': {
                            backgroundColor: mode === 'dark' ? 'rgba(167, 139, 250, 0.05)' : '#ffffff',
                            boxShadow: mode === 'dark' ? '0 0 0 2px rgba(167, 139, 250, 0.2)' : '0 0 0 2px rgba(99, 102, 241, 0.15)',
                        },
                        '&.Mui-focused fieldset': {
                            borderColor: mode === 'dark' ? '#a78bfa' : '#4f46e5',
                            borderWidth: '1px',
                        },
                    },
                }
            }
        },
        MuiSelect: {
            styleOverrides: {
                root: {
                    fontSize: '0.85rem',
                    borderRadius: 4,
                }
            }
        },
        MuiMenu: {
            styleOverrides: {
                paper: {
                    borderRadius: 6,
                    border: `1px solid ${mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'}`,
                    boxShadow: mode === 'dark' ? '0 10px 25px rgba(0, 0, 0, 0.5)' : '0 10px 25px rgba(0, 0, 0, 0.08)',
                }
            }
        },
        MuiTooltip: {
            styleOverrides: {
                tooltip: {
                    backgroundColor: mode === 'dark' ? '#1e293b' : '#334155',
                    color: '#ffffff',
                    fontSize: '0.7rem',
                    fontWeight: 500,
                    padding: '6px 12px',
                    borderRadius: 4,
                    border: `1px solid ${mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'transparent'}`,
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                }
            }
        },
    },
    typography: {
        fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        h1: { fontWeight: 800, fontSize: '2.25rem', letterSpacing: '-0.025em' },
        h2: { fontWeight: 800, fontSize: '1.75rem', letterSpacing: '-0.02em' },
        h3: { fontWeight: 700, fontSize: '1.5rem', letterSpacing: '-0.015em' },
        h4: { fontWeight: 700, fontSize: '1.25rem', letterSpacing: '-0.01em' },
        h5: { fontWeight: 600, fontSize: '1.125rem' },
        h6: { fontWeight: 600, fontSize: '0.9375rem' },
        subtitle1: { fontWeight: 600, fontSize: '0.875rem' },
        subtitle2: { fontWeight: 600, fontSize: '0.8125rem' },
        body1: { fontSize: '0.875rem', lineHeight: 1.6 },
        body2: { fontSize: '0.8125rem', lineHeight: 1.5 },
        caption: { fontSize: '0.75rem', lineHeight: 1.4, letterSpacing: '0.01em' },
        button: { fontWeight: 600, fontSize: '0.8rem' },
        overline: { fontWeight: 700, fontSize: '0.65rem', letterSpacing: '0.06em', textTransform: 'uppercase' },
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
