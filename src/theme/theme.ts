import { createTheme } from '@mui/material/styles';

export const getTheme = (mode: 'light' | 'dark') => createTheme({
    palette: {
        mode,
        primary: {
            main: mode === 'dark' ? '#5c6bc0' : '#3f51b5',
            light: mode === 'dark' ? '#8e99f3' : '#757de8',
            dark: mode === 'dark' ? '#26418f' : '#002984',
            contrastText: '#ffffff'
        },
        secondary: {
            main: mode === 'dark' ? '#00897b' : '#00796b',
            light: mode === 'dark' ? '#4ebaaa' : '#48a999',
            dark: mode === 'dark' ? '#005b4f' : '#004c40',
            contrastText: '#ffffff'
        },
        background: {
            default: mode === 'dark' ? '#121212' : '#f5f5f5',
            paper: mode === 'dark' ? '#1e1e1e' : '#ffffff',
        },
        text: {
            primary: mode === 'dark' ? '#ffffff' : '#212121',
            secondary: mode === 'dark' ? '#b0bec5' : '#546e7a',
        },
        divider: mode === 'dark' ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.12)',
        success: {
            main: '#388e3c',
            contrastText: '#ffffff'
        },
        warning: {
            main: '#f57c00',
            contrastText: '#ffffff'
        },
        error: {
            main: '#d32f2f',
            contrastText: '#ffffff'
        },
        info: {
            main: '#1976d2',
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
                    fontFamily: '"Roboto", "Helvetica Neue", "Arial", sans-serif',
                    fontWeight: 400,
                    letterSpacing: '0.01em',
                    lineHeight: 1.6,
                    backgroundColor: mode === 'dark' ? '#121212' : '#f5f5f5',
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
                    transition: 'background-color 0.3s',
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
                    backgroundColor: mode === 'dark' ? '#1e1e1e' : '#ffffff',
                    backgroundImage: 'none',
                    boxShadow: 'none',
                    borderBottom: `1px solid ${mode === 'dark' ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.12)'}`,
                    height: 56,
                }
            }
        },
        MuiDialog: {
            styleOverrides: {
                paper: {
                    backgroundColor: mode === 'dark' ? '#1e1e1e' : '#ffffff',
                    backgroundImage: 'none',
                    border: `1px solid ${mode === 'dark' ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.12)'}`,
                    boxShadow: mode === 'dark' ? '0 8px 32px rgba(0, 0, 0, 0.5)' : '0 8px 32px rgba(0, 0, 0, 0.1)',
                    borderRadius: 8,
                }
            }
        },
        MuiCard: {
            styleOverrides: {
                root: {
                    backgroundImage: 'none',
                    backgroundColor: mode === 'dark' ? '#1e1e1e' : '#ffffff',
                    border: `1px solid ${mode === 'dark' ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.12)'}`,
                    boxShadow: 'none',
                    borderRadius: 8,
                }
            }
        },
        MuiCardContent: {
            styleOverrides: {
                root: {
                    padding: '20px !important',
                    '&:last-child': { paddingBottom: '20px !important' },
                }
            }
        },
        MuiButton: {
            styleOverrides: {
                root: {
                    textTransform: 'none',
                    fontWeight: 600,
                    borderRadius: 4,
                    fontSize: '0.9rem',
                    boxShadow: 'none',
                    '&:hover': {
                        boxShadow: 'none',
                    }
                },
                containedPrimary: {
                    boxShadow: 'none',
                    '&:hover': {
                        boxShadow: 'none',
                    },
                },
                outlined: {
                    borderWidth: '1px !important',
                    borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.23)' : 'rgba(0, 0, 0, 0.23)',
                }
            }
        },
        MuiTableCell: {
            styleOverrides: {
                head: {
                    fontWeight: 700,
                    fontSize: '0.85rem',
                    color: mode === 'dark' ? '#eceff1' : '#37474f',
                    padding: '12px 16px',
                    borderBottom: `1px solid ${mode === 'dark' ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.12)'}`,
                    backgroundColor: mode === 'dark' ? '#262626' : '#fcfcfc',
                },
                body: {
                    fontSize: '0.85rem',
                    padding: '12px 16px',
                    color: mode === 'dark' ? '#ffffff' : '#212121',
                    borderBottom: `1px solid ${mode === 'dark' ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.12)'}`,
                }
            }
        },
        MuiTableRow: {
            styleOverrides: {
                root: {
                    '&:last-child td': { borderBottom: 0 },
                    '&:hover': { backgroundColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.04)' : 'rgba(0, 0, 0, 0.04)' }
                }
            }
        },
        MuiChip: {
            styleOverrides: {
                root: {
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    borderRadius: 4,
                },
            }
        },
        MuiTextField: {
            defaultProps: {
                size: 'small',
            },
            styleOverrides: {
                root: {
                    '& .MuiOutlinedInput-root': {
                        borderRadius: 4,
                        fontSize: '0.9rem',
                    }
                }
            }
        },
        MuiFormControl: {
            defaultProps: {
                size: 'small',
            },
        },
        MuiSelect: {
            defaultProps: {
                size: 'small',
            },
        }
    },
    typography: {
        fontFamily: '"Roboto", "Helvetica Neue", "Arial", sans-serif',
        h1: { fontWeight: 700, fontSize: '2.5rem' },
        h2: { fontWeight: 700, fontSize: '2rem' },
        h3: { fontWeight: 600, fontSize: '1.75rem' },
        h4: { fontWeight: 600, fontSize: '1.5rem' },
        h5: { fontWeight: 600, fontSize: '1.25rem' },
        h6: { fontWeight: 600, fontSize: '1rem' },
        subtitle1: { fontWeight: 500, fontSize: '1rem' },
        subtitle2: { fontWeight: 500, fontSize: '0.875rem' },
        body1: { fontSize: '1rem', lineHeight: 1.6 },
        body2: { fontSize: '0.875rem', lineHeight: 1.5 },
        caption: { fontSize: '0.75rem', fontWeight: 500 },
        overline: { fontWeight: 600, fontSize: '0.75rem', textTransform: 'uppercase' },
    }
});

export const CHART_COLORS = {
    throughput: '#1976d2',
    latency: '#388e3c',
    errors: '#d32f2f',
    warning: '#f57c00',
    info: '#0288d1',
};

export const STATUS_COLORS = {
    healthy: '#388e3c',
    degraded: '#f57c00',
    critical: '#d32f2f',
    unknown: '#757575',
};
