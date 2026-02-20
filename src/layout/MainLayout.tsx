import React, { useState, useMemo, useEffect } from 'react';
import { ThemeProvider, CssBaseline, Box } from '@mui/material';
import { useKafka } from '../store/KafkaContext';
import { getTheme } from '../theme/theme';
import { GlobalHeader } from './GlobalHeader';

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

    const theme = useMemo(() => getTheme(mode), [mode]);
    const currentHash = window.location.hash.replace('#', '') || 'clusters';

    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
                <GlobalHeader
                    mode={mode}
                    onToggleMode={() => setMode(m => m === 'dark' ? 'light' : 'dark')}
                    activeCluster={activeCluster}
                    currentHash={currentHash}
                />

                <Box sx={{ flex: 1, pt: '50px', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                    <Box component="main" sx={{
                        flexGrow: 1, width: '100%', height: '100%', overflow: 'hidden',
                        bgcolor: 'background.default',
                        position: 'relative',
                        '&::before': {
                            content: '""',
                            position: 'absolute',
                            top: 0, left: 0, right: 0, bottom: 0,
                            background: mode === 'dark'
                                ? 'radial-gradient(circle at 50% 0%, rgba(139, 92, 246, 0.08) 0%, transparent 50%), radial-gradient(circle at 100% 100%, rgba(45, 212, 191, 0.05) 0%, transparent 50%)'
                                : 'radial-gradient(circle at 50% 0%, rgba(99, 102, 241, 0.05) 0%, transparent 50%), radial-gradient(circle at 100% 100%, rgba(20, 184, 166, 0.05) 0%, transparent 50%)',
                            pointerEvents: 'none',
                            zIndex: 0
                        }
                    }}>
                        <Box sx={{ position: 'relative', zIndex: 1, height: '100%' }}>
                            {children}
                        </Box>
                    </Box>
                </Box>
            </Box>
        </ThemeProvider>
    );
};

export default MainLayout;
