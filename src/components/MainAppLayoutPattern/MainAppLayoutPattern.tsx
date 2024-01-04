import React, { FC } from 'react';

type Props = {
  smallSlot?: React.ReactNode;
  largeSlot?: React.ReactNode;
  cornerSlot?: React.ReactNode;
};

const MainAppLayoutPattern: FC<Props> = ({
  cornerSlot,
  smallSlot,
  largeSlot,
}) => {
  return (
    <>
      {cornerSlot && (
        <div
          className="absolute left-0 bottom-0 w-[240px] h-[230px] 
          rounded-tr-[80px] border-t-[25px] border-r-[25px] border-tuna bg-charade z-20"
        >
          <div className="absolute bottom-0 -right-[25px] h-[70px] w-full bg-charade" />

          <div className="absolute w-full h-full z-[2]">{cornerSlot}</div>
        </div>
      )}

      <div
        className={`absolute flex h-full w-full bg-tuna ${
          cornerSlot && 'rotate-180'
        }`}
      >
        <div className="flex flex-col w-[30%] relative">
          <div className="h-[60px] bg-charade" />
          <div className="absolute flex items-center flex-1 bg-gray-gradient
            rounded-tr-[30px] w-[101%] h-3/4 bottom-0 pl-25"
          >
            <div className={`w-full ${cornerSlot && 'rotate-180'}`}>{smallSlot}</div>
          </div>
        </div>
        <div
          className={`flex items-center flex-1 h-3/4 pl-50 pr-25 bg-charade rounded-bl-[37px] ${
            cornerSlot && 'pr-[240px]'
          }`}
        >
          <div className={`flex w-full ${cornerSlot ? 'rotate-180' : ''}`}>
            {largeSlot}
          </div>
        </div>
      </div>
    </>
  );
};

export default MainAppLayoutPattern;
