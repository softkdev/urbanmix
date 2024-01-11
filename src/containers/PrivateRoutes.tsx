import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { CircularProgress } from '@mui/material';
import { isMobile } from 'react-device-detect';

import { useAuth } from '@/shared/context/AuthProvider';
import PrivateLayout from '@/layouts/PrivateLayout';

const PrivateRoutes = () => {
  const { user } = useAuth();
  const location = useLocation();

  if (isMobile) {
    return <Navigate to="/block-mobile-usage" />;
  }

  if (user === undefined) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <CircularProgress />
      </div>
    );
  }

  return !user ? (
    <PrivateLayout>
      <Outlet />
    </PrivateLayout>
  ) : (
    <Navigate to="welcome" state={{ from: location }} />
  );
};

export default PrivateRoutes;
