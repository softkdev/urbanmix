import { FC, PropsWithChildren } from 'react';
import { IconButton, Tooltip, Typography } from '@mui/material';
import LogoutIcon from '@mui/icons-material/Logout';
import { useAuth } from '@/shared/context/AuthProvider';

const PrivateLayout: FC<PropsWithChildren> = ({ children }) => {
  const { userData, signOut } = useAuth();

  return (
    <div className="w-full h-screen flex overflow-hidden">
      <div className="flex items-center justify-between absolute top-0 right-0 p-4 z-10">
        <div className="flex flex-col">
          <Typography variant="h6" className="text-white">
            {userData?.fullName}
          </Typography>

          <Typography variant="subtitle2" className="text-white">
            {userData?.email}
          </Typography>
        </div>

        <Tooltip title="Logout" arrow>
          <IconButton onClick={() => signOut()} className="text-white">
            <LogoutIcon />
          </IconButton>
        </Tooltip>
      </div>
      {children}
    </div>
  );
};

export default PrivateLayout;
