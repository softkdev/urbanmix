import { Typography } from '@mui/material';
import logoLine from '@/assets/images/logo/logo-line.svg';
import logoTitle from '@/assets/images/logo/logo-title.svg';
import logoText from '@/assets/images/logo/logo-text.svg';

const MainAppLogo = () => {
  return (
    <div className="flex flex-col items-start">
      <img src={logoText} alt="" />
      <img src={logoTitle} alt="" className="mt-10" />
      <img src={logoLine} alt="" className="mt-10" />

      <Typography className="ml-30 mt-5 text-white" variant="caption2">
        {/* 656 St Marcos Ave, New York, NY 10030 */}
      </Typography>
    </div>
  );
};

export default MainAppLogo;
