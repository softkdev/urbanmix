import { FC } from "react";

const Welcome:FC = () => {
  return (
    <div className="w-full h-screen flex">
      <div className="flex flex-col z-10 m-auto justify-center items-center p-4 w-full">
        <img src="/logo.svg" alt="Logo" className="mb-8" />
      </div>
      <img
        src="/bg-bottom-auth.jpg"
        className="absolute left-0 bottom-0 w-full"
      />
    </div>
  )
}

export default Welcome;
