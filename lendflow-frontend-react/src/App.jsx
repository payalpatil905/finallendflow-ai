import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Overview from './pages/Overview';
import Application from './pages/Application';
import SimulatorPage from './pages/Simulatorpage';
import ReportsPage from './pages/Reportspage';

// Layout
import Layout from './components/Layout';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('isLoggedIn') === 'true';
  });

  useEffect(() => {
    localStorage.setItem('isLoggedIn', isAuthenticated ? 'true' : 'false');
  }, [isAuthenticated]);

  // Simple protected route wrapper
  const Protected = ({ children }) => (isAuthenticated ? children : <Navigate to="/login" replace />);

  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/" element={<Home />} />
        <Route
          path="/login"
          element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login setIsAuthenticated={setIsAuthenticated} initialIsRegister={false} />}
        />
        <Route
          path="/register"
          element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login setIsAuthenticated={setIsAuthenticated} initialIsRegister={true} />}
        />

        {/* Protected pages wrapped individually with Layout */}
        <Route
          path="/dashboard"
          element={
            <Protected>
              <Layout>
                <Dashboard setIsAuthenticated={setIsAuthenticated} />
              </Layout>
            </Protected>
          }
        />
        <Route
          path="/overview"
          element={
            <Protected>
              <Layout>
                <Overview />
              </Layout>
            </Protected>
          }
        />
        <Route
          path="/application"
          element={
            <Protected>
              <Layout>
                <Application setIsAuthenticated={setIsAuthenticated} />
              </Layout>
            </Protected>
          }
        />
        <Route
          path="/simulator"
          element={
            <Protected>
              <Layout>
                <SimulatorPage />
              </Layout>
            </Protected>
          }
        />
        <Route
          path="/reports"
          element={
            <Protected>
              <Layout>
                <ReportsPage />
              </Layout>
            </Protected>
          }
        />

        {/* 404 fallback */}
        <Route path="*" element={<div className="p-6 text-xl">404 - Page Not Found</div>} />
      </Routes>
    </BrowserRouter>
  );
}