import React, { useState, useCallback, createContext, useContext } from 'react';
import { Box, Snackbar, Alert, AlertTitle, Slide, SlideProps, Button, Typography, Stack, alpha } from '@mui/material';
import { ErrorOutlineRounded as ErrorIcon, RefreshRounded as RefreshIcon } from '@mui/icons-material';

interface ErrorContextType {
    showError: (message: string, title?: string) => void;
    showSuccess: (message: string) => void;
    showInfo: (message: string) => void;
    showWarning: (message: string) => void;
}

const ErrorContext = createContext<ErrorContextType | undefined>(undefined);

export const useError = () => {
    const context = useContext(ErrorContext);
    if (!context) throw new Error('useError must be used within ErrorProvider');
    return context;
};

interface ErrorProviderProps {
    children: React.ReactNode;
}

const SlideLeft = (props: SlideProps) => <Slide {...props} direction="left" />;

export const ErrorProvider: React.FC<ErrorProviderProps> = ({ children }) => {
    const [snackbar, setSnackbar] = useState<{
        open: boolean;
        message: string;
        severity: 'error' | 'success' | 'info' | 'warning';
        title?: string;
    }>({ open: false, message: '', severity: 'info' });

    const show = useCallback((message: string, severity: 'error' | 'success' | 'info' | 'warning', title?: string) => {
        setSnackbar({ open: true, message, severity, title });
    }, []);

    const showError = useCallback((message: string, title?: string) => show(message, 'error', title || 'Error'), [show]);
    const showSuccess = useCallback((message: string) => show(message, 'success'), [show]);
    const showInfo = useCallback((message: string) => show(message, 'info'), [show]);
    const showWarning = useCallback((message: string) => show(message, 'warning'), [show]);

    const handleClose = (_: any, reason?: string) => {
        if (reason === 'clickaway') return;
        setSnackbar(prev => ({ ...prev, open: false }));
    };

    return (
        <ErrorContext.Provider value={{ showError, showSuccess, showInfo, showWarning }}>
            {children}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={snackbar.severity === 'error' ? 7000 : 4000}
                onClose={handleClose}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                TransitionComponent={SlideLeft}
            >
                <Alert
                    onClose={handleClose}
                    severity={snackbar.severity}
                    variant="filled"
                    sx={{
                        minWidth: 300,
                        maxWidth: 480,
                        fontWeight: 500,
                        borderRadius: 2,
                        boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
                        '& .MuiAlert-message': { fontSize: '0.85rem' },
                    }}
                >
                    {snackbar.title && (
                        <AlertTitle sx={{ fontWeight: 700, fontSize: '0.88rem', mb: 0.25 }}>
                            {snackbar.title}
                        </AlertTitle>
                    )}
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </ErrorContext.Provider>
    );
};

// ── ErrorBoundary ─────────────────────────────────────────────────────────────

export class ErrorBoundary extends React.Component<
    { children: React.ReactNode; fallback?: React.ReactNode },
    { hasError: boolean; error?: Error }
> {
    constructor(props: { children: React.ReactNode; fallback?: React.ReactNode }) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError(error: Error) {
        return { hasError: true, error };
    }

    componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
        console.error('[ConnectX] Global error caught:', error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            if (this.props.fallback) return this.props.fallback;

            return (
                <Box sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: '100vh',
                    gap: 3,
                    p: 4,
                    bgcolor: 'background.default',
                }}>
                    <Box sx={{
                        width: 72, height: 72, borderRadius: '50%',
                        bgcolor: alpha('#d32f2f', 0.1),
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                        <ErrorIcon sx={{ fontSize: 40, color: 'error.main' }} />
                    </Box>
                    <Stack spacing={1} alignItems="center" sx={{ maxWidth: 460, textAlign: 'center' }}>
                        <Typography variant="h5" fontWeight={800} color="text.primary">
                            Something went wrong
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                            {this.state.error?.message || 'An unexpected error occurred.'}
                        </Typography>
                        <Typography variant="caption" color="text.disabled" sx={{
                            fontFamily: 'monospace', bgcolor: 'action.hover',
                            px: 1.5, py: 0.5, borderRadius: 1, mt: 1, display: 'block',
                            maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                        }}>
                            {this.state.error?.stack?.split('\n')[1]?.trim() || ''}
                        </Typography>
                    </Stack>
                    <Button
                        variant="contained"
                        startIcon={<RefreshIcon />}
                        onClick={() => window.location.reload()}
                        sx={{ borderRadius: 2, px: 4, fontWeight: 700, mt: 1 }}
                    >
                        Reload App
                    </Button>
                </Box>
            );
        }

        return this.props.children;
    }
}
