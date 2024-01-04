import { FC, PropsWithChildren } from 'react';
import logo from '@/assets/images/logo/logo.svg';

const AuthLayout: FC<PropsWithChildren> = ({ children }) => {
  return (
    <div className="flex h-screen w-full">
      <div className="z-10 m-auto flex w-full flex-col items-center justify-center p-16">
        <img
          src={logo}
          alt="Logo"
          className="mb-32 h-40 w-[144px] md:h-auto md:w-auto"
        />
        {children}
      </div>
      <img
        src="/bg-bottom-auth.png"
        className="absolute bottom-0 left-0 w-full"
        alt="footer_image"
      />
    </div>
  );
};

export default AuthLayout;
