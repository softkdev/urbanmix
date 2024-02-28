import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { isMobile } from 'react-device-detect';

import { Loader } from '@/components/Loader/Loader';

import { useAuth } from '@/shared/context/AuthProvider';
import { PrivateLayout } from '@/layouts/PrivateLayout';

const PrivateRoutes = () => {
  const { user } = useAuth();
  const location = useLocation();

  if (isMobile) {
    return <Navigate to="/block-mobile-usage" />;
  }

  if (user === undefined) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader title="Launching Your Workspace..." center />
      </div>
    );
  }

  return user ? (
    <PrivateLayout>
      <Outlet />
    </PrivateLayout>
  ) : (
    <Navigate to="welcome" state={{ from: location }} />
  );
};

export default PrivateRoutes;
