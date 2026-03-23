import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../common/LoadingSpinner';

/**
 * ProtectedRoute Component
 * Wraps routes that require authentication and optionally a specific role.
 *
 * Props:
 *   requiredRole (string) — if provided, user.role must match. Non-matching
 *                           authenticated users are redirected to / with a
 *                           state flag so a toast can be shown.
 */
const ProtectedRoute = ({ children, requiredRole }) => {
  const { isAuthenticated, loading, user } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner message="Checking authentication..." />
      </div>
    );
  }

  // Not logged in → send to login, preserve intended destination
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Logged in but wrong role → send to home with an unauthorized flag
  if (requiredRole === 'admin' && user?.userType !== 'ADMIN') {
    return <Navigate to="/" state={{ unauthorized: true }} replace />;
  }

  return children;
};

export default ProtectedRoute;
