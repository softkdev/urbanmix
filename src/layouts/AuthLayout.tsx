import { FC, PropsWithChildren } from 'react';

const AuthLayout: FC<PropsWithChildren> = ({ children }) => {
  return (
    <div className="w-full h-screen flex">
      <div className="flex flex-col z-10 m-auto justify-center items-center p-16 w-full">
        <img
          src="/logo.svg"
          alt="Logo"
          className="mb-32 w-[144px] h-40 md:w-auto md:h-auto"
        />
        {children}
      </div>
      <img
        src="/bg-bottom-auth.png"
        className="absolute left-0 bottom-0 w-full"
        alt="footer_image"
      />
    </div>
  );
};

export default AuthLayout;
