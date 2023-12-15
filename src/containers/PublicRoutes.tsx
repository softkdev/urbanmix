import { Navigate, Outlet } from 'react-router-dom';
import { CircularProgress } from '@mui/material';
import { useAuth } from '@/shared/context/AuthProvider';

const PublicRoutes = () => {
  const { user } = useAuth();

  if (user === undefined) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <CircularProgress />
      </div>
    );
  }

  return user ? <Navigate to="/" replace /> : <Outlet />;
};
export default PublicRoutes;
