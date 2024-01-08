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
          className="absolute bottom-0 left-0 z-20 h-[230px] 
          w-[240px] rounded-tr-[80px] border-r-[25px] border-t-[25px] border-tuna bg-charade"
        >
          <div className="absolute -right-[25px] bottom-0 h-[70px] w-full bg-charade" />

          <div className="absolute z-[2] h-full w-full">{cornerSlot}</div>
        </div>
      )}

      <div
        className={`absolute flex h-full w-full bg-tuna ${
          cornerSlot && 'rotate-180'
        }`}
      >
        <div className="relative flex w-[30%] flex-col">
          <div className="h-[60px] bg-charade" />
          <div
            className="absolute bottom-0 flex h-3/4 w-[101%]
            flex-1 items-center rounded-tr-[30px] bg-gray-gradient pl-25"
          >
            <div className={`w-full ${cornerSlot && 'rotate-180'}`}>
              {smallSlot}
            </div>
          </div>
        </div>
        <div
          className={`flex h-3/4 flex-1 items-center rounded-bl-[37px] bg-charade pl-50 pr-25 ${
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
