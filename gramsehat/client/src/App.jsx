import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { OfflineProvider } from './context/OfflineContext';
import OfflineBanner from './components/OfflineBanner';
import LoginPage from './pages/LoginPage';
import AshaDashboard from './pages/AshaDashboard';
import NewPatientPage from './pages/NewPatientPage';
import TriageResultPage from './pages/TriageResultPage';
import DoctorDashboard from './pages/DoctorDashboard';
import OutbreakAlertPage from './pages/OutbreakAlertPage';
import AdminPanel from './pages/AdminPanel';

function ProtectedRoute({ children, roles }) {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/login" replace />;

  return children;
}

function AppRoutes() {
  const { user, isAuthenticated } = useAuth();

  const getDefaultRoute = () => {
    if (!isAuthenticated) return '/login';
    const routes = { asha: '/dashboard', doctor: '/doctor', admin: '/admin' };
    return routes[user.role] || '/login';
  };

  return (
    <>
      <OfflineBanner />
      <Toaster position="top-center" toastOptions={{ duration: 3000 }} />
      <Routes>
        <Route path="/login" element={isAuthenticated ? <Navigate to={getDefaultRoute()} /> : <LoginPage />} />
        <Route path="/dashboard" element={<ProtectedRoute roles={['asha']}><AshaDashboard /></ProtectedRoute>} />
        <Route path="/new-patient" element={<ProtectedRoute roles={['asha']}><NewPatientPage /></ProtectedRoute>} />
        <Route path="/triage/:id" element={<ProtectedRoute roles={['asha', 'doctor']}><TriageResultPage /></ProtectedRoute>} />
        <Route path="/doctor" element={<ProtectedRoute roles={['doctor']}><DoctorDashboard /></ProtectedRoute>} />
        <Route path="/outbreak/:village" element={<ProtectedRoute roles={['doctor', 'admin']}><OutbreakAlertPage /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminPanel /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to={getDefaultRoute()} replace />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <OfflineProvider>
            <AppRoutes />
          </OfflineProvider>
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}
