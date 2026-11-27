import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CivicProvider } from './context/CivicContext';
import { AppLayout } from './components/layout/AppLayout';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { DriverPortalPage } from './pages/DriverPortalPage';
import { AdminUsersPage } from './pages/AdminUsersPage';
import { LiveFleetMapPage } from './pages/LiveFleetMapPage';
import { VehiclesPage } from './pages/VehiclesPage';
import { DriversPage } from './pages/DriversPage';
import { WardsServicePointsPage } from './pages/WardsServicePointsPage';
import { DutyRoutesPage } from './pages/DutyRoutesPage';
import { TripsPage } from './pages/TripsPage';
import { FuelManagementPage } from './pages/FuelManagementPage';
import { MaintenancePage } from './pages/MaintenancePage';
import { AlertsPage } from './pages/AlertsPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { LoadingSpinner } from './components/feedback/LoadingSpinner';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center">
        <LoadingSpinner label="Authenticating municipal session..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

const RoleRoute: React.FC<{
  children: React.ReactNode;
  allowedRoles: string[];
}> = ({ children, allowedRoles }) => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center">
        <LoadingSpinner label="Checking role authorization..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Enforce access control
  if (user && !allowedRoles.includes(user.role)) {
    if (user.role === 'driver') {
      return (
        <Navigate
          to="/driver/portal"
          state={{ accessDenied: true, attemptedPath: location.pathname }}
          replace
        />
      );
    }
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

export const App: React.FC = () => {
  return (
    <CivicProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* 1. Public Municipal Homepage */}
            <Route path="/" element={<HomePage />} />

            {/* 2. Public Auth Route (Sign In & Sign Up) */}
            <Route path="/login" element={<LoginPage />} />

            {/* 3. Field Driver Mobile Portal */}
            <Route
              path="/driver/portal"
              element={
                <ProtectedRoute>
                  <DriverPortalPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/driver-portal"
              element={
                <ProtectedRoute>
                  <DriverPortalPage />
                </ProtectedRoute>
              }
            />

            {/* 4. Protected Municipal Operations Console & Administration Routes */}
            <Route
              element={
                <ProtectedRoute>
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/dashboard" element={<DashboardPage />} />

              {/* Central Admin User Management & Approvals (Strictly Admin Only) */}
              <Route
                path="/admin/users"
                element={
                  <RoleRoute allowedRoles={['admin']}>
                    <AdminUsersPage />
                  </RoleRoute>
                }
              />

              {/* Municipal Operational Modules (Admin & Officer Only) */}
              <Route
                path="/live-map"
                element={
                  <RoleRoute allowedRoles={['admin', 'officer']}>
                    <LiveFleetMapPage />
                  </RoleRoute>
                }
              />
              <Route
                path="/vehicles"
                element={
                  <RoleRoute allowedRoles={['admin', 'officer']}>
                    <VehiclesPage />
                  </RoleRoute>
                }
              />
              <Route
                path="/drivers"
                element={
                  <RoleRoute allowedRoles={['admin', 'officer']}>
                    <DriversPage />
                  </RoleRoute>
                }
              />
              <Route
                path="/wards-service-points"
                element={
                  <RoleRoute allowedRoles={['admin', 'officer']}>
                    <WardsServicePointsPage />
                  </RoleRoute>
                }
              />
              <Route
                path="/duty-routes"
                element={
                  <RoleRoute allowedRoles={['admin', 'officer']}>
                    <DutyRoutesPage />
                  </RoleRoute>
                }
              />
              <Route
                path="/trips"
                element={
                  <RoleRoute allowedRoles={['admin', 'officer']}>
                    <TripsPage />
                  </RoleRoute>
                }
              />
              <Route
                path="/fuel-management"
                element={
                  <RoleRoute allowedRoles={['admin', 'officer']}>
                    <FuelManagementPage />
                  </RoleRoute>
                }
              />
              <Route
                path="/maintenance"
                element={
                  <RoleRoute allowedRoles={['admin', 'officer']}>
                    <MaintenancePage />
                  </RoleRoute>
                }
              />
              <Route
                path="/alerts"
                element={
                  <RoleRoute allowedRoles={['admin', 'officer']}>
                    <AlertsPage />
                  </RoleRoute>
                }
              />
              <Route
                path="/reports"
                element={
                  <RoleRoute allowedRoles={['admin', 'officer']}>
                    <ReportsPage />
                  </RoleRoute>
                }
              />
              <Route
                path="/settings"
                element={
                  <RoleRoute allowedRoles={['admin', 'officer']}>
                    <SettingsPage />
                  </RoleRoute>
                }
              />
            </Route>

            {/* 404 Fallback */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </CivicProvider>
  );
};

export default App;
