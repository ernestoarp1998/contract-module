import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider }         from './context/ToastContext';

import Sidebar  from './components/layout/Sidebar';
import Topbar   from './components/layout/Topbar';
import Toast    from './components/common/Toast';

import LoginPage           from './pages/LoginPage';
import DashboardPage       from './pages/DashboardPage';
import TemplatesPage       from './pages/TemplatesPage';
import TemplateDetailPage  from './pages/TemplateDetailPage';
import ContractsPage       from './pages/ContractsPage';
import ContractDetailPage  from './pages/ContractDetailPage';

import './styles/globals.css';
import './styles/animations.css';
import './styles/components.css';

function PrivateRoute({ children }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

function AppShell() {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="*"      element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-content">
        <Topbar />
        <Routes>
          <Route path="/dashboard"           element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
          <Route path="/templates"           element={<PrivateRoute><TemplatesPage /></PrivateRoute>} />
          <Route path="/templates/:uuid"     element={<PrivateRoute><TemplateDetailPage /></PrivateRoute>} />
          <Route path="/contracts"           element={<PrivateRoute><ContractsPage /></PrivateRoute>} />
          <Route path="/contracts/:uuid"     element={<PrivateRoute><ContractDetailPage /></PrivateRoute>} />
          <Route path="*"                    element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <AppShell />
          <Toast />
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
