import { Avatar, Typography } from '@mui/material';

const MainAppUserInfo = () => {
  return (
    <div className="flex items-center gap-10">
      <Avatar className="!bg-[#E1A0FF]">CA</Avatar>

      <div className="flex flex-col">
        <Typography variant="captionMedium" className="text-white">
          Cool Asset Manager
        </Typography>

        <Typography variant="captionLight" className="text-kimberly">
          cool@urbanmix.com
        </Typography>
      </div>
    </div>
  );
};

export default MainAppUserInfo;
