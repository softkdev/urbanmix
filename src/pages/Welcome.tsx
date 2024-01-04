import { FC } from 'react';
import { Link } from 'react-router-dom';
import { Stack, Typography } from '@mui/material';
import { Vacancy } from '@/components/shared/Icons/Vancy';
import { Net } from '@/components/shared/Icons/Net';
import Lottie from 'react-lottie';
import animationData from '../assets/city.json';

const Welcome: FC = () => {
  return (
    <div className="relative h-screen w-full">
      <Lottie
        style={{
          height: '100vh',
          minWidth: '100vw',
          cursor: 'auto',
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
      <div className="absolute bottom-[40%] left-1/2 -translate-x-1/2">
        {/* <img src="/bg_welcome.jfif" className="h-[700px] min-w-[1188px]" /> */}
        <Stack
          justifyContent="center"
          alignItems="center"
          gap="20px"
          className="absolute bottom-[20px] left-1/2 min-w-[450px] -translate-x-1/2 rounded-3xl bg-black bg-opacity-70 p-20"
        >
          <Typography
            variant="h1"
            className="align-middle text-[70px] text-white"
            sx={{ textShadow: '2px 2px 10px rgba(255,255,255,0.5)' }}
          >
            URBAN
            <Net
              sx={{
                fontSize: '70px',
                marginLeft: '5px',
                marginRight: '-14px',
                paddingTop: '5px',
                filter: 'drop-shadow(3px 5px 2px rgba(255, 255, 255, 0.5))',
              }}
            />
            I
            <Vacancy
              sx={{
                fontSize: '70px',
                marginLeft: '5px',
                marginRight: '-14px',
                paddingTop: '5px',
                filter: 'drop-shadow(3px 5px 2px rgba(255, 255, 255, 0.5))',
              }}
            />
          </Typography>
          <Typography
            variant="h2"
            className="font-[30px] leading-[20px] text-white"
          >
            Digital Twin for Real Estate
          </Typography>
        </Stack>
      </div>
      {/* <img
        src="/bg-bottom-auth.png"
        className="absolute bottom-0 left-0 h-2/5 w-full"
      /> */}
      <Stack
        direction="row"
        alignItems="center"
        className="absolute bottom-[30%] left-1/2 w-[40%] -translate-x-1/2 rounded-full bg-primary p-3"
      >
        <Link
          to="/login"
          className="grow border-0 border-r border-solid border-white pr-16 text-center text-white"
        >
          Login
        </Link>
        <Link
          to="/register"
          className="grow border-0 border-l border-solid border-white pl-16 text-center text-white"
        >
          Sign Up
        </Link>
      </Stack>
    </div>
  );
};

export default Welcome;
