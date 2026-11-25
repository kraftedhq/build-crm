import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const ProtectedRoute = () => {
  const { token, userNumber } = useAuth();

  if (!token && !userNumber) {
    return <Navigate to="/" />;
  }

  return <Outlet />;
};
