
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="screen-loader">
        <div className="loader-spinner" />
        <p>Preparing your health dashboard...</p>
      </div>
    );
  }

  if (!user) {
    const loginPath = allowedRoles?.includes('doctor')
      ? '/doctor/login'
      : allowedRoles?.includes('admin')
        ? '/admin/login'
        : '/patient/login';

    return <Navigate to={loginPath} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const dashboardPath =
      user.role === 'admin'
        ? '/admin'
        : user.role === 'doctor'
          ? '/doctor'
          : '/';

    return <Navigate to={dashboardPath} replace />;
  }

  return children;
}
