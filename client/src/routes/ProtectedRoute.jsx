import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';

export default function ProtectedRoute({ allowedRoles = [] }) {
  const { isAuthenticated, user } = useAuthStore();

  console.log('🛡️ ProtectedRoute - isAuthenticated:', isAuthenticated);
  console.log('🛡️ ProtectedRoute - user:', user);

  if (!isAuthenticated) {
    console.log('❌ Not authenticated, redirecting to /login');
    return <Navigate to="/login" replace />;
  }

  // ✅ Skip role check if no roles specified or user has no role
  if (allowedRoles.length > 0 && user?.role && !allowedRoles.includes(user.role)) {
    console.log('❌ Role not allowed:', user.role);
    return <Navigate to="/unauthorized" replace />;
  }

  console.log('✅ Access granted');
  return <Outlet />;
}