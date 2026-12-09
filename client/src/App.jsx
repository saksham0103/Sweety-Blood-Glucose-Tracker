
import { Navigate, Route, Routes } from 'react-router-dom';

import ProtectedRoute from './components/ProtectedRoute';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import DoctorDashboard from './pages/DoctorDashboard';
import DoctorDirectory from './pages/DoctorDirectory';
import AdminDashboard from './pages/AdminDashboard';

export default function App() {
  return (
    <Routes>
      {/* Separate login pages */}
      <Route
        path="/patient/login"
        element={<AuthPage mode="login" role="patient" />}
      />

      <Route
        path="/doctor/login"
        element={<AuthPage mode="login" role="doctor" />}
      />

      <Route
        path="/admin/login"
        element={<AuthPage mode="login" role="admin" />}
      />

      {/* Default login opens patient login */}
      <Route
        path="/login"
        element={<Navigate to="/patient/login" replace />}
      />

      {/* Registration remains unchanged */}
      <Route
        path="/register"
        element={<AuthPage mode="register" />}
      />

      {/* Admin */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      {/* Patient */}
      <Route
        path="/"
        element={
          <ProtectedRoute allowedRoles={['patient']}>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/doctors"
        element={
          <ProtectedRoute allowedRoles={['patient']}>
            <DoctorDirectory />
          </ProtectedRoute>
        }
      />

      {/* Doctor */}
      <Route
        path="/doctor"
        element={
          <ProtectedRoute allowedRoles={['doctor']}>
            <DoctorDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  );
}
