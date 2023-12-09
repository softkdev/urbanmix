import { Navigate, Outlet } from 'react-router-dom';
import { CircularProgress } from '@mui/material';
import { useAuth } from '@/shared/context/AuthProvider';
import PrivateLayout from '@/layouts/PrivateLayout';

const AuthGuardedOutlet = () => {
  const { user } = useAuth();

  if (user === null) return <Navigate to="/auth" />;

  if (user)
    return (
      <PrivateLayout>
        <Outlet />
      </PrivateLayout>
    );

  return (
    <div className="flex h-screen w-full items-center justify-center">
      <CircularProgress />
    </div>
  );
};

export default AuthGuardedOutlet;
