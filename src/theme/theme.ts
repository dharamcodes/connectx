import { createTheme } from '@mui/material';

export const getTheme = (mode: 'light' | 'dark') => createTheme({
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
                    padding: '10px !important',
                    '&:last-child': { paddingBottom: '10px !important' },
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
                    minHeight: 50,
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
                    fontSize: '0.6rem',
                    color: mode === 'dark' ? '#818CF8' : '#4F46E5',
                    padding: '6px 10px',
                },
                body: {
                    fontSize: '0.75rem',
                    padding: '5px 10px',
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
        h5: { fontWeight: 700, fontSize: '1rem', letterSpacing: '0.03em', textTransform: 'uppercase' },
        h6: { fontWeight: 700, fontSize: '0.9rem', letterSpacing: '0.03em', textTransform: 'uppercase' },
        subtitle1: { fontWeight: 600, fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.03em' },
        subtitle2: { fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.04em' },
        body1: { fontSize: '0.85rem', lineHeight: 1.6 },
        body2: { fontSize: '0.8rem', lineHeight: 1.55 },
        caption: { fontSize: '0.72rem', lineHeight: 1.4 },
        button: { fontWeight: 700, fontSize: '0.72rem' },
    }
});
