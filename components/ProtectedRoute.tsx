
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

interface ProtectedRouteProps {
  element: React.ReactElement;
  isAdminRoute?: boolean;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ element, isAdminRoute = false }) => {
  const { user, admin } = useAuth();

  if (isAdminRoute) {
    if (!admin) {
      return <Navigate to="/admin/login" />;
    }
  } else {
    if (!user) {
      return <Navigate to="/login" />;
    }
  }

  return element;
};

export default ProtectedRoute;
