import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/shared/context/AuthProvider';

const AuthGuardedOutlet = () => {
  const { user } = useAuth();

  if (user === null) return <Navigate to="/auth" />;

  return <Outlet />;
};

export default AuthGuardedOutlet;
