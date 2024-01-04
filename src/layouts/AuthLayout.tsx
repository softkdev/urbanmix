import { FC, PropsWithChildren } from 'react';
import logo from '@/assets/images/logo/logo.svg';
import Lottie from 'react-lottie';
import animationData from '../assets/city.json';

const AuthLayout: FC<PropsWithChildren> = ({ children }) => {
  return (
    <div className="relative flex h-screen w-full">
      <div className="absolute left-0 top-0">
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
      </div>
      <div className="relative z-10 m-auto flex w-full flex-col items-center justify-center">
        <div className="flex flex-col items-center justify-center rounded-3xl bg-black bg-opacity-70 p-20">
          <img
            src={logo}
            alt="Logo"
            className="mb-32 h-40 w-[144px] md:h-auto md:w-auto"
          />
          {children}
        </div>
      </div>
      {/* <img
        src="/bg-bottom-auth.png"
        className="absolute bottom-0 left-0 w-full"
        alt="footer_image"
      /> */}
    </div>
  );
};

export default AuthLayout;
