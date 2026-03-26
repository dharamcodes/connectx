import { useState, useEffect } from "react";
import { Box, Fade } from '@mui/material';
import MainLayout from "./layout/MainLayout";
import Dashboard from "./features/dashboard/Dashboard";
import ConnectionView from "./features/connection/ConnectionView";
import ProducerView from "./features/publisher/ProducerView";
import MessageConsumerView from "./features/consumers/MessageConsumerView";
import DataBrowserView from "./features/browser/DataBrowserView";
import { KafkaProvider } from "./store/KafkaContext";
import { ErrorBoundary, ErrorProvider } from "./components/ErrorBoundary";

function App() {
  const [activeView, setActiveView] = useState("clusters");
  const [fadedView, setFadedView] = useState("clusters");
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '') || 'clusters';
      if (hash === fadedView) return;
      // Fade out → swap view → fade in
      setVisible(false);
      setTimeout(() => {
        setActiveView(hash);
        setFadedView(hash);
        setVisible(true);
      }, 120);
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange();
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [fadedView]);

  return (
    <ErrorBoundary>
      <ErrorProvider>
        <KafkaProvider>
          <MainLayout>
            <Fade in={visible} timeout={160}>
              <Box sx={{ height: '100%', overflow: 'hidden' }}>
                {activeView === 'monitor' && (
                  <Box sx={{ height: '100%', overflow: 'auto' }}>
                    <Dashboard />
                  </Box>
                )}
                {activeView === 'clusters' && (
                  <Box sx={{ height: '100%', overflow: 'hidden' }}>
                    <ConnectionView />
                  </Box>
                )}
                {activeView === 'producers' && (
                  <Box sx={{ height: '100%', overflow: 'hidden' }}>
                    <ProducerView />
                  </Box>
                )}
                {activeView === 'consumers' && (
                  <Box sx={{ height: '100%', overflow: 'auto' }}>
                    <MessageConsumerView />
                  </Box>
                )}
                {activeView === 'browser' && (
                  <Box sx={{ height: '100%', overflow: 'hidden' }}>
                    <DataBrowserView />
                  </Box>
                )}
              </Box>
            </Fade>
          </MainLayout>
        </KafkaProvider>
      </ErrorProvider>
    </ErrorBoundary>
  );

}

export default App;
