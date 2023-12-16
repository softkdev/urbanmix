import { FC } from 'react';
import AppIcon, { iconTypes } from '@/components/shared/AppIcon/AppIcon';

type Props = {
  title: string;
  icon: keyof typeof iconTypes;
  isBig?: boolean;
};

const MainAppAction: FC<Props> = ({ title, icon, isBig }) => {
  return (
    <div
      className={`hover:opacity-80 flex flex-col justify-center items-center shrink-0 w-[65px] h-[65px]
        border-[3px] border-tuna bg-mirage rounded-full cursor-pointer ${
          isBig && 'w-[85px] h-[85px]'
        }`}
    >
      <AppIcon name={icon} />
      <span className="mt-2 text-[10px] text-waterloo">{title}</span>
    </div>
  );
};

export default MainAppAction;
