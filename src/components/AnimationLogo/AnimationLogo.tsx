import { FC } from 'react';

const AnimationLogo: FC = () => {
  return (
    <div className="h-[80px] w-[80px] [perspective:1000px]">
      <div
        className="relative
        w-full h-full animation-rotate-logo transition-all duration-500 [transform-style:preserve-3d]"
      >
        <div className="absolute inset-0">
          <img
            src="/icon-loader.svg"
            alt="Loaging"
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </div>
  );
};

export default AnimationLogo;
