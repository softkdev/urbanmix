import { FC } from 'react';
import { Link } from 'react-router-dom';
import { Stack, Typography } from '@mui/material';
import { Vacancy } from '@/components/shared/Icons/Vancy';
import { Net } from '@/components/shared/Icons/Net';
import Lottie from 'lottie-react';
import animationData from '../assets/city.json';

const Welcome: FC = () => {
  return (
    <div className="relative flex h-screen w-full items-center justify-center">
      <div
        style={{
          height: '70vh',
          width: '70%',
          cursor: 'auto',
          position: 'absolute',
          left: '50%',
          top: '50%',
          transform: 'translateY(-50%) translateX(-50%)',
          opacity: '0.8',
          filter: 'grayscale(60%)',
          borderRadius: '20px',
          overflow: 'hidden',
        }}
      >
        <Lottie
          animationData={animationData}
          autoPlay
          rendererSettings={{
            preserveAspectRatio: 'xMidYMid slice',
          }}
          loop
        />
      </div>
      <div className="relative flex flex-col items-center rounded-3xl bg-black bg-opacity-70 p-20">
        <Stack justifyContent="center" alignItems="center" gap="20px" mb="40px">
          <Typography
            variant="h1"
            className="align-middle text-white sm:text-[70px]"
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
            className="font-[30px] leading-[10px] text-white"
          >
            Digital Twin for Real Estate
          </Typography>
        </Stack>
        <Stack
          direction="row"
          alignItems="center"
          className=" min-w-[calc(100vw_-_60px)] rounded-full bg-primary p-3 sm:min-w-[600px] md:min-w-[700px]"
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
    </div>
  );
};

export default Welcome;
