import { Avatar, IconButton, Tooltip, Typography } from '@mui/material';
import LogoutIcon from '@mui/icons-material/Logout';
import { useAuth } from '@/shared/context/AuthProvider';

const MainAppUserInfo = () => {
  const { userData, signOut } = useAuth();

  return (
    <div className="flex items-center gap-10">
      <Avatar className="!bg-[#E1A0FF]" />
      <div className="right-0 top-0 z-10 flex items-center justify-between p-4">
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
    </div>
  );
};

export default MainAppUserInfo;
