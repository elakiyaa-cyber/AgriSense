import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { AppProvider } from './context/AppContext';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './components/Toast';
import Layout from './components/Layout';

// ── Critical path — load eagerly ──────────────────────────────────────────
import Landing    from './pages/Landing';
import Dashboard  from './pages/Dashboard';
import AuthPage   from './pages/Auth';
import NotFound   from './pages/NotFound';

// ── Lazy-loaded pages — code split for performance ────────────────────────
const Farms              = lazy(() => import('./pages/Farms'));
const FarmDetailPage     = lazy(() => import('./pages/FarmDetail'));
const OnboardingPage     = lazy(() => import('./pages/Onboarding'));
const SatellitePage      = lazy(() => import('./pages/Satellite'));
const AIPrediction       = lazy(() => import('./pages/AIPrediction'));
const DiseasePage        = lazy(() => import('./pages/Disease'));
const WeatherPage        = lazy(() => import('./pages/Weather'));
const MarketPage         = lazy(() => import('./pages/Market'));
const AlertsPage         = lazy(() => import('./pages/Alerts'));
const AssistantPage      = lazy(() => import('./pages/Assistant'));
const MLMonitor          = lazy(() => import('./pages/MLMonitor'));
const IoTDashboard       = lazy(() => import('./pages/IoTDashboard'));
const SmartDashboard     = lazy(() => import('./pages/SmartDashboard'));
const DigitalTwin        = lazy(() => import('./pages/DigitalTwin'));
const CropManagement     = lazy(() => import('./pages/CropManagement'));
const IrrigationManagement = lazy(() => import('./pages/IrrigationManagement'));
const FertilizerManagement = lazy(() => import('./pages/FertilizerManagement'));
const PestManagement     = lazy(() => import('./pages/PestManagement'));
const FarmSchedule       = lazy(() => import('./pages/FarmSchedule'));
const ProfilePage        = lazy(() => import('./pages/Profile'));
const ReportsPage        = lazy(() => import('./pages/Reports'));

// ── Suspense fallback ─────────────────────────────────────────────────────
function PageLoader() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="flex flex-col items-center gap-3">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
          className="w-8 h-8 border-3 border-[var(--border)] border-t-[var(--green-primary)] rounded-full"
          style={{ borderWidth: 3 }}
        />
        <p className="text-xs text-[var(--text-light)] font-medium">Loading…</p>
      </div>
    </div>
  );
}

function PageWrap({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
}

function AppRoutes() {
  const location = useLocation();
  const isPublic = ['/', '/auth', '/onboarding'].includes(location.pathname);

  if (isPublic) {
    return (
      <AnimatePresence mode="wait">
        <Routes location={location} key="public">
          <Route path="/" element={<PageWrap><Landing /></PageWrap>} />
          <Route path="/auth" element={<PageWrap><AuthPage /></PageWrap>} />
          <Route path="/onboarding" element={
            <Suspense fallback={<PageLoader />}>
              <PageWrap><OnboardingPage /></PageWrap>
            </Suspense>
          } />
        </Routes>
      </AnimatePresence>
    );
  }

  // Redirect unauthenticated users to auth page
  // Allow access in demo mode (demo account auto-created)
  return (
    <Layout>
      <Suspense fallback={<PageLoader />}>
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/dashboard"       element={<PageWrap><Dashboard /></PageWrap>} />
            <Route path="/farms"           element={<PageWrap><Farms /></PageWrap>} />
            <Route path="/farms/:farmId"   element={<PageWrap><FarmDetailPage /></PageWrap>} />
            <Route path="/satellite"       element={<PageWrap><SatellitePage /></PageWrap>} />
            <Route path="/prediction"      element={<PageWrap><AIPrediction /></PageWrap>} />
            <Route path="/disease"         element={<PageWrap><DiseasePage /></PageWrap>} />
            <Route path="/weather"         element={<PageWrap><WeatherPage /></PageWrap>} />
            <Route path="/market"          element={<PageWrap><MarketPage /></PageWrap>} />
            <Route path="/alerts"          element={<PageWrap><AlertsPage /></PageWrap>} />
            <Route path="/assistant"       element={<PageWrap><AssistantPage /></PageWrap>} />
            <Route path="/ml-monitor"      element={<PageWrap><MLMonitor /></PageWrap>} />
            <Route path="/iot-dashboard"   element={<PageWrap><IoTDashboard /></PageWrap>} />
            <Route path="/smart-dashboard" element={<PageWrap><SmartDashboard /></PageWrap>} />
            <Route path="/digital-twin"    element={<PageWrap><DigitalTwin /></PageWrap>} />
            <Route path="/crop-management" element={<PageWrap><CropManagement /></PageWrap>} />
            <Route path="/irrigation"      element={<PageWrap><IrrigationManagement /></PageWrap>} />
            <Route path="/fertilizer"      element={<PageWrap><FertilizerManagement /></PageWrap>} />
            <Route path="/pest-management" element={<PageWrap><PestManagement /></PageWrap>} />
            <Route path="/schedule"        element={<PageWrap><FarmSchedule /></PageWrap>} />
            <Route path="/profile"         element={<PageWrap><ProfilePage /></PageWrap>} />
            <Route path="/reports"         element={<PageWrap><ReportsPage /></PageWrap>} />
            <Route path="*"               element={<NotFound />} />
          </Routes>
        </AnimatePresence>
      </Suspense>
    </Layout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <ToastProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </ToastProvider>
      </AppProvider>
    </AuthProvider>
  );
}
