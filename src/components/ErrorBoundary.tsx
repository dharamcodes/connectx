import React, { useState, useCallback, createContext, useContext } from 'react';
import { Box, Snackbar, Alert, AlertTitle } from '@mui/material';

interface ErrorContextType {
    showError: (message: string, title?: string) => void;
    showSuccess: (message: string) => void;
    showInfo: (message: string) => void;
}

const ErrorContext = createContext<ErrorContextType | undefined>(undefined);

export const useError = () => {
    const context = useContext(ErrorContext);
    if (!context) {
        throw new Error('useError must be used within ErrorProvider');
    }
    return context;
};

interface ErrorProviderProps {
    children: React.ReactNode;
}

export const ErrorProvider: React.FC<ErrorProviderProps> = ({ children }) => {
    const [snackbar, setSnackbar] = useState<{
        open: boolean;
        message: string;
        severity: 'error' | 'success' | 'info' | 'warning';
        title?: string;
    }>({
        open: false,
        message: '',
        severity: 'error',
    });

    const showError = useCallback((message: string, title?: string) => {
        setSnackbar({ open: true, message, severity: 'error', title: title || 'Error' });
    }, []);

    const showSuccess = useCallback((message: string) => {
        setSnackbar({ open: true, message, severity: 'success' });
    }, []);

    const showInfo = useCallback((message: string) => {
        setSnackbar({ open: true, message, severity: 'info' });
    }, []);

    const handleClose = () => {
        setSnackbar(prev => ({ ...prev, open: false }));
    };

    return (
        <ErrorContext.Provider value={{ showError, showSuccess, showInfo }}>
            {children}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={5000}
                onClose={handleClose}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            >
                <Alert 
                    onClose={handleClose} 
                    severity={snackbar.severity}
                    variant="filled"
                    sx={{ 
                        minWidth: 300,
                        fontWeight: 500,
                    }}
                >
                    {snackbar.title && <AlertTitle sx={{ fontWeight: 600, fontSize: '0.85rem' }}>{snackbar.title}</AlertTitle>}
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </ErrorContext.Provider>
    );
};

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
        console.error('Global error caught:', error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            if (this.props.fallback) {
                return this.props.fallback;
            }
            return (
                <Box sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: '100vh',
                    p: 4,
                    bgcolor: 'background.default',
                }}>
                    <Alert 
                        severity="error" 
                        variant="filled"
                        sx={{ maxWidth: 500 }}
                    >
                        <AlertTitle sx={{ fontWeight: 600 }}>Something went wrong</AlertTitle>
                        {this.state.error?.message || 'An unexpected error occurred. Please refresh the application.'}
                    </Alert>
                </Box>
            );
        }

        return this.props.children;
    }
}
