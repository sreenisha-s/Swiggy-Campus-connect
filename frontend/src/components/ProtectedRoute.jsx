import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from './LoadingSpinner';

export default function ProtectedRoute({ children }) {
  const { student, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingSpinner label="Verifying student session..." />;
  }

  if (!student) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return children;
}
