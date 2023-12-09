import { FC } from 'react';
import { Link } from 'react-router-dom';

const Welcome: FC = () => {
  return (
    <div className="w-full h-screen flex">
      <div className="flex flex-col z-10 m-auto justify-center items-center p-4 w-full">
        <img src="/logo.svg" alt="Logo" className="mb-8" />
        <div className="flex items-center bg-primary p-3 justify-center w-1/2 rounded-full">
          <Link
            to="/auth/login"
            className="text-white  pr-16 border-0 border-solid border-r border-white"
          >
            Login
          </Link>
          <Link
            to="/auth/register"
            className="text-white pl-16 border-0 border-solid border-l border-white"
          >
            Sign Up
          </Link>
        </div>
      </div>
      <img
        src="/bg-bottom-auth.jpg"
        className="absolute left-0 bottom-0 w-full"
      />
    </div>
  );
};

export default Welcome;
