import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Home from './pages/Home';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Overview from './pages/Overview';
import Application from './pages/Application';
import SimulatorPage from './pages/Simulatorpage';
import ReportsPage from './pages/Reportspage';
import Layout from './components/Layout';
import { AUTH_CHANGED_EVENT, isAuthenticated } from './utils/auth';

import FinancialChatbotWidget from './components/FinancialChatbotWidget';

function ProtectedRoute({ isAllowed, children }) {
  return isAllowed ? children : <Navigate to="/" replace />;
}

export default function App() {
  const [authenticated, setAuthenticated] = useState(() => isAuthenticated());

  useEffect(() => {
    const syncAuth = () => setAuthenticated(isAuthenticated());

    window.addEventListener(AUTH_CHANGED_EVENT, syncAuth);
    window.addEventListener('storage', syncAuth);

    return () => {
      window.removeEventListener(AUTH_CHANGED_EVENT, syncAuth);
      window.removeEventListener('storage', syncAuth);
    };
  }, []);

  return (
    <>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={authenticated ? <Navigate to="/home" replace /> : <LandingPage />} />
        <Route path="/home" element={<Home />} />
        <Route
          path="/login"
          element={authenticated ? <Navigate to="/home" replace /> : <Login setIsAuthenticated={setAuthenticated} initialIsRegister={false} />}
        />
        <Route
          path="/register"
          element={authenticated ? <Navigate to="/home" replace /> : <Login setIsAuthenticated={setAuthenticated} initialIsRegister={true} />}
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute isAllowed={authenticated}>
              <Navigate to="/overview" replace />
            </ProtectedRoute>
          }
        />
        <Route
          path="/overview"
          element={
            <ProtectedRoute isAllowed={authenticated}>
              <Layout>
                <Overview />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/application"
          element={
            <ProtectedRoute isAllowed={authenticated}>
              <Layout>
                <Application setIsAuthenticated={setAuthenticated} />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/simulator"
          element={
            <ProtectedRoute isAllowed={authenticated}>
              <Layout>
                <SimulatorPage />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/reports"
          element={
            <ProtectedRoute isAllowed={authenticated}>
              <Layout>
                <ReportsPage />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<div className="p-6 text-xl">404 - Page Not Found</div>} />
      </Routes>
    </BrowserRouter>
    <FinancialChatbotWidget />
    </>
  );
}
