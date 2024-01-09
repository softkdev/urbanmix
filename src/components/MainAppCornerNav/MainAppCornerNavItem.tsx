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
      className={`flex h-[65px] w-[65px] shrink-0 cursor-pointer flex-col items-center justify-center
        rounded-full border-[3px] border-tuna bg-mirage hover:opacity-80 ${
          isBig && 'h-[85px] w-[85px]'
        }`}
    >
      <AppIcon name={icon} />
      <span className="mt-2 text-[10px] text-waterloo">{title}</span>
    </div>
  );
};

export default MainAppAction;
