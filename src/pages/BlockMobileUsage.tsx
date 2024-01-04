import { FC } from 'react';
import { Typography } from '@mui/material';
import Lottie from 'react-lottie';
import animationData from '../assets/city.json';

const BlockMobileUsage: FC = () => {
  return (
    <div className="relative flex h-screen w-full items-center justify-center">
      <Lottie
        style={{
          height: '100vh',
          width: '100vw',
          cursor: 'auto',
          position: 'absolute',
          left: '0',
          top: '50%',
          transform: 'translateY(-50%)',
        }}
        options={{
          loop: true,
          autoplay: true,
          animationData,
          rendererSettings: {
            preserveAspectRatio: 'xMidYMid slice',
          },
        }}
      />
      <div className="relative flex flex-col items-center rounded-3xl bg-black bg-opacity-70 p-20">
        <Typography variant="h1" className="text-white">
          This website is optimized for desktop usage!
        </Typography>
      </div>
    </div>
  );
};

export default BlockMobileUsage;
