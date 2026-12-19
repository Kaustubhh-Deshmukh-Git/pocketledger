import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Loader from './Loader.jsx';

export default function PublicOnlyRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <Loader label="Checking session..." />;
  }

  if (user) {
    return <Navigate to="/" replace />;
  }

  return children;
}
