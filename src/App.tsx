import { useState, useEffect } from "react";
import { Box, Typography, Stack, Grid, Card, CardContent } from '@mui/material';
import MainLayout from "./layout/MainLayout";
import Dashboard from "./features/dashboard/Dashboard";
import ConnectionView from "./features/connection/ConnectionView";
import { KafkaProvider } from "./store/KafkaContext";

function App() {
  const [activeView, setActiveView] = useState("dashboard");

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '') || 'dashboard';
      setActiveView(hash);
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange();
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  return (
    <KafkaProvider>
      <MainLayout>
        {activeView === 'dashboard' && (
          <Box sx={{ height: '100%', overflow: 'hidden' }}>
            <Dashboard />
          </Box>
        )}

        {activeView === 'connection' && (
          <Box sx={{ height: '100%', overflow: 'hidden' }}>
            <ConnectionView />
          </Box>
        )}

        {['consumers', 'publisher'].includes(activeView) && (
          <Box sx={{
            height: '100%',
            p: { xs: 2, md: 3 }, // Reduced padding for compactness
            bgcolor: 'background.default',
            overflow: 'auto'
          }}>
            <Stack spacing={3}>
              {/* Professional Heading - No Gradients */}
              <Box>
                <Typography variant="h5" sx={{
                  fontWeight: 700,
                  letterSpacing: '-0.01em',
                  textTransform: 'uppercase', // Keep uppercase or switch to Title Case? User asked for professional.
                  color: 'text.primary',
                  mb: 0.5
                }}>
                  {activeView} Management
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ fontWeight: 500 }}>
                  A premium, high-performance {activeView === 'publisher' ? 'message publication hub' : 'consumer group monitoring suite'} is under active development.
                </Typography>
              </Box>

              {/* Progress Cards Layout */}
              <Grid container spacing={2}>
                {[
                  { label: 'System Readiness', value: '94%', color: 'success.main', status: 'STABLE' },
                  { label: 'API Integration', value: 'In Progress', color: 'info.main', status: 'ACTIVE' },
                  { label: 'Design Fidelity', value: 'High', color: 'secondary.main', status: 'VERIFIED' },
                  { label: 'ETA', value: 'Q1 2026', color: 'warning.main', status: 'SCHEDULED' },
                ].map((card, idx) => (
                  <Grid size={{ xs: 12, sm: 6, md: 3 }} key={idx}>
                    <Card sx={{ height: '100%' }}>
                      <CardContent sx={{ p: 2 }}>
                        <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
                          <Box sx={{ width: 4, height: 16, bgcolor: card.color, borderRadius: 1 }} />
                          <Typography variant="caption" sx={{
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            color: 'text.secondary',
                            letterSpacing: 0.5
                          }}>
                            {card.label}
                          </Typography>
                        </Stack>
                        <Stack direction="row" justifyContent="space-between" alignItems="flex-end">
                          <Typography variant="h6" fontWeight={700}>{card.value}</Typography>
                          <Typography variant="caption" sx={{ color: card.color, fontWeight: 700, fontSize: '0.65rem', border: '1px solid', borderColor: card.color, px: 0.5, borderRadius: 0.5 }}>
                            {card.status}
                          </Typography>
                        </Stack>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>

              {/* Development Roadmap Section */}
              <Card>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 2, display: 'flex', alignItems: 'center', gap: 1.5, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Feature Roadmap
                  </Typography>
                  <Stack spacing={1.5}>
                    {[
                      'Real-time stream monitoring and message inspection',
                      'Advanced consumer lag analysis and rebalancing alerts',
                      'Schema Registry integration and payload validation',
                      'Multi-cluster publishing with transactional support'
                    ].map((item, i) => (
                      <Stack key={i} direction="row" spacing={2} alignItems="center">
                        <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: 'primary.main', opacity: 0.6 }} />
                        <Typography variant="body2" color="text.secondary" fontWeight={500}>{item}</Typography>
                      </Stack>
                    ))}
                  </Stack>
                </CardContent>
              </Card>
            </Stack>
          </Box>
        )}
      </MainLayout>
    </KafkaProvider>
  );
}

export default App;
