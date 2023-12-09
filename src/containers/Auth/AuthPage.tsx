import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/shared/context/AuthProvider';

const AuthPage = () => {
  const { user } = useAuth();

  if (user) return <Navigate to="/" />;

  return <Outlet />;
};

export default AuthPage;
