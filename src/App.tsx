import { useState, useEffect } from "react";
import { Box } from '@mui/material';
import MainLayout from "./layout/MainLayout";
import Dashboard from "./features/dashboard/Dashboard";
import ConnectionView from "./features/connection/ConnectionView";
import ProducerView from "./features/publisher/ProducerView";
import ConsumerView from "./features/consumers/ConsumerView";
import { KafkaProvider } from "./store/KafkaContext";

function App() {
  const [activeView, setActiveView] = useState("clusters");

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '') || 'clusters';
      setActiveView(hash);
    };
    const handleClick = (e: MouseEvent) => {
      console.log('GLOBAL CLICK:', e.target);
    };
    window.addEventListener('click', handleClick);
    window.addEventListener('hashchange', handleHashChange);
    handleHashChange();
    return () => {
      window.removeEventListener('click', handleClick);
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  return (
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
            <ConsumerView />
          </Box>
        )}
      </MainLayout>
    </KafkaProvider>
  );
}

export default App;
