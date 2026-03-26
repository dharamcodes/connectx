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
                        position: 'relative'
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
