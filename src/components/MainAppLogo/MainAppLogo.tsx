import { Typography } from '@mui/material';

const MainAppLogo = () => {
  return (
    <div className="flex flex-col items-start">
      <img src="/src/assets/images/logo/logo-text.svg" alt="" />
      <img
        src="/src/assets/images/logo/logo-title.svg"
        alt=""
        className="mt-10"
      />
      <img
        src="/src/assets/images/logo/logo-line.svg"
        alt=""
        className="mt-10"
      />

      <Typography className="mt-5 text-white ml-30" variant="caption2">
        656 St Marcos Ave, New York, NY 10030
      </Typography>
    </div>
  );
};

export default MainAppLogo;
