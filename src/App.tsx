import { useState, useEffect } from "react";
import { Box } from '@mui/material';
import MainLayout from "./layout/MainLayout";
import Dashboard from "./features/dashboard/Dashboard";
import ConnectionView from "./features/connection/ConnectionView";
import ProducerView from "./features/publisher/ProducerView";
import MessageConsumerView from "./features/consumers/MessageConsumerView";
import DataBrowserView from "./features/browser/DataBrowserView";
import { KafkaProvider } from "./store/KafkaContext";
import { ErrorBoundary } from "./components/ErrorBoundary";

function App() {
  const [activeView, setActiveView] = useState("clusters");

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '') || 'clusters';
      setActiveView(hash);
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange();
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  return (
    <ErrorBoundary>
      <KafkaProvider>
        <MainLayout>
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
            <Box sx={{ height: '100%', overflow: 'auto' }}>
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
        </MainLayout>
      </KafkaProvider>
    </ErrorBoundary>
  );
}

export default App;
