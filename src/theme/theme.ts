import { createTheme } from '@mui/material';

export const getTheme = (mode: 'light' | 'dark') => createTheme({
    palette: {
        mode,
        primary: {
            main: mode === 'dark' ? '#818CF8' : '#4F46E5',
            light: mode === 'dark' ? '#A5B4FC' : '#818CF8',
            dark: mode === 'dark' ? '#6366F1' : '#3730A3',
            contrastText: '#ffffff'
        },
        secondary: {
            main: '#14B8A6',
            light: '#2DD4BF',
            dark: '#0D9488',
            contrastText: '#ffffff'
        },
        background: {
            default: mode === 'dark' ? '#0F172A' : '#F8FAFC',
            paper: mode === 'dark' ? '#1E293B' : '#FFFFFF',
        },
        text: {
            primary: mode === 'dark' ? '#E2E8F0' : '#1E293B',
            secondary: mode === 'dark' ? '#94A3B8' : '#64748B',
        },
        divider: mode === 'dark' ? 'rgba(148, 163, 184, 0.1)' : 'rgba(148, 163, 184, 0.15)',
        success: {
            main: '#10B981',
            light: '#34D399',
            dark: '#059669',
            contrastText: '#ffffff'
        },
        warning: {
            main: '#F59E0B',
            light: '#FBBF24',
            dark: '#D97706',
            contrastText: '#ffffff'
        },
        error: {
            main: '#EF4444',
            light: '#F87171',
            dark: '#DC2626',
            contrastText: '#ffffff'
        },
        info: {
            main: '#0EA5E9',
            light: '#38BDF8',
            dark: '#0284C7',
            contrastText: '#ffffff'
        },
    },
    shape: { borderRadius: 8 },
    components: {
        MuiCssBaseline: {
            styleOverrides: {
                html: { height: '100%', overflow: 'hidden' },
                body: {
                    height: '100%',
                    overflow: 'hidden',
                    margin: 0,
                    fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                    fontWeight: 400,
                    letterSpacing: '0',
                    lineHeight: 1.6,
                    backgroundColor: mode === 'dark' ? '#0F172A' : '#F8FAFC',
                },
                '#root': { height: '100%' },
                '*::-webkit-scrollbar': { width: '6px', height: '6px' },
                '*::-webkit-scrollbar-thumb': {
                    backgroundColor: mode === 'dark' ? 'rgba(148, 163, 184, 0.2)' : 'rgba(100, 116, 139, 0.25)',
                    borderRadius: '6px',
                },
                '*::-webkit-scrollbar-track': { backgroundColor: 'transparent' },
            }
        },
        MuiAppBar: {
            styleOverrides: {
                root: {
                    backgroundColor: mode === 'dark' ? '#0F172A' : '#FFFFFF',
                    backgroundImage: 'none',
                    boxShadow: 'none',
                    borderBottom: `1px solid ${mode === 'dark' ? 'rgba(148, 163, 184, 0.1)' : 'rgba(148, 163, 184, 0.12)'}`,
                    height: 50,
                }
            }
        },
        MuiToolbar: {
            styleOverrides: {
                root: { '@media (min-width: 600px)': { minHeight: 50 } }
            }
        },
        MuiDialog: {
            styleOverrides: {
                paper: {
                    backgroundColor: mode === 'dark' ? '#1E293B' : '#FFFFFF',
                    backgroundImage: 'none',
                    border: `1px solid ${mode === 'dark' ? 'rgba(148, 163, 184, 0.15)' : 'rgba(148, 163, 184, 0.15)'}`,
                    boxShadow: mode === 'dark' ? '0 25px 50px -12px rgba(0, 0, 0, 0.5)' : '0 25px 50px -12px rgba(0, 0, 0, 0.15)',
                }
            }
        },
        MuiDialogTitle: {
            styleOverrides: {
                root: {
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    fontWeight: 700,
                    fontSize: '0.75rem',
                    color: mode === 'dark' ? '#818CF8' : '#4F46E5',
                }
            }
        },
        MuiDialogContent: {
            styleOverrides: {
                root: {
                    color: mode === 'dark' ? '#E2E8F0' : '#1E293B',
                }
            }
        },
        MuiCard: {
            styleOverrides: {
                root: {
                    backgroundImage: 'none',
                    backgroundColor: mode === 'dark' ? '#1E293B' : '#FFFFFF',
                    border: `1px solid ${mode === 'dark' ? 'rgba(148, 163, 184, 0.1)' : 'rgba(148, 163, 184, 0.12)'}`,
                    boxShadow: mode === 'dark'
                        ? '0 4px 6px -1px rgba(0, 0, 0, 0.3), 0 2px 4px -2px rgba(0, 0, 0, 0.2)'
                        : '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -2px rgba(0, 0, 0, 0.03)',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                        borderColor: mode === 'dark' ? 'rgba(129, 140, 248, 0.25)' : 'rgba(79, 70, 229, 0.2)',
                        boxShadow: mode === 'dark'
                            ? '0 10px 15px -3px rgba(0, 0, 0, 0.3), 0 4px 6px -4px rgba(0, 0, 0, 0.2)'
                            : '0 10px 15px -3px rgba(0, 0, 0, 0.05), 0 4px 6px -4px rgba(0, 0, 0, 0.02)',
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
                    fontWeight: 600,
                    letterSpacing: '0.04em',
                    borderRadius: 6,
                    boxShadow: 'none',
                    fontSize: '0.7rem',
                    padding: '6px 16px',
                    '&:hover': {
                        boxShadow: 'none'
                    },
                },
                containedPrimary: {
                    backgroundColor: mode === 'dark' ? '#6366F1' : '#4F46E5',
                    '&:hover': {
                        backgroundColor: mode === 'dark' ? '#4F46E5' : '#3730A3'
                    },
                },
                containedSecondary: {
                    backgroundColor: mode === 'dark' ? '#14B8A6' : '#0D9488',
                    '&:hover': {
                        backgroundColor: mode === 'dark' ? '#0D9488' : '#0F766E'
                    },
                }
            }
        },
        MuiTab: {
            styleOverrides: {
                root: {
                    textTransform: 'uppercase',
                    fontWeight: 600,
                    letterSpacing: '0.05em',
                    minHeight: 50,
                    fontSize: '0.65rem',
                    color: mode === 'dark' ? '#64748B' : '#94A3B8',
                    transition: 'all 0.2s ease',
                    '&.Mui-selected': {
                        color: mode === 'dark' ? '#E2E8F0' : '#1E293B',
                    }
                }
            }
        },
        MuiTableCell: {
            styleOverrides: {
                head: {
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                    fontWeight: 700,
                    fontSize: '0.6rem',
                    color: mode === 'dark' ? '#818CF8' : '#4F46E5',
                    padding: '8px 12px',
                    backgroundColor: mode === 'dark' ? '#1E293B' : '#F8FAFC',
                },
                body: {
                    fontSize: '0.8rem',
                    padding: '8px 12px',
                    color: mode === 'dark' ? '#E2E8F0' : '#1E293B',
                }
            }
        },
        MuiTableRow: {
            styleOverrides: {
                root: {
                    '&:hover': {
                        backgroundColor: mode === 'dark' ? 'rgba(129, 140, 248, 0.05)' : 'rgba(79, 70, 229, 0.04)',
                    }
                }
            }
        },
        MuiChip: {
            styleOverrides: {
                root: {
                    fontSize: '0.7rem',
                    fontWeight: 600,
                    height: 24,
                }
            }
        },
        MuiTextField: {
            defaultProps: { size: 'small' },
            styleOverrides: {
                root: {
                    '& .MuiOutlinedInput-root': {
                        fontSize: '0.8rem',
                        '& fieldset': {
                            borderColor: mode === 'dark' ? 'rgba(148, 163, 184, 0.2)' : 'rgba(148, 163, 184, 0.25)',
                        },
                        '&:hover fieldset': {
                            borderColor: mode === 'dark' ? 'rgba(148, 163, 184, 0.35)' : 'rgba(79, 70, 229, 0.3)',
                        },
                        '&.Mui-focused fieldset': {
                            borderColor: mode === 'dark' ? '#818CF8' : '#4F46E5',
                        },
                    },
                }
            }
        },
        MuiSelect: {
            styleOverrides: {
                root: {
                    fontSize: '0.8rem',
                }
            }
        },
        MuiTooltip: {
            styleOverrides: {
                tooltip: {
                    backgroundColor: mode === 'dark' ? '#334155' : '#1E293B',
                    fontSize: '0.7rem',
                    fontWeight: 500,
                    padding: '6px 10px',
                    borderRadius: 4,
                }
            }
        },
    },
    typography: {
        fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        h1: { fontWeight: 700, fontSize: '2rem', letterSpacing: '-0.02em' },
        h2: { fontWeight: 700, fontSize: '1.5rem', letterSpacing: '-0.01em' },
        h3: { fontWeight: 600, fontSize: '1.25rem' },
        h4: { fontWeight: 600, fontSize: '1.125rem' },
        h5: { fontWeight: 600, fontSize: '1rem', letterSpacing: '0.02em' },
        h6: { fontWeight: 600, fontSize: '0.875rem', letterSpacing: '0.03em' },
        subtitle1: { fontWeight: 600, fontSize: '0.8rem', letterSpacing: '0.03em' },
        subtitle2: { fontWeight: 600, fontSize: '0.75rem', letterSpacing: '0.04em' },
        body1: { fontSize: '0.875rem', lineHeight: 1.6 },
        body2: { fontSize: '0.8125rem', lineHeight: 1.5 },
        caption: { fontSize: '0.75rem', lineHeight: 1.4 },
        button: { fontWeight: 600, fontSize: '0.75rem', letterSpacing: '0.03em' },
        overline: { fontWeight: 700, fontSize: '0.625rem', letterSpacing: '0.08em' },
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
