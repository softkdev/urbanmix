import { FC } from 'react';
import AppIcon, { iconTypes } from '@/components/shared/AppIcon/AppIcon';

type Props = {
  icon: keyof typeof iconTypes;
};

const MainAppBottomNavItem: FC<Props> = ({ icon }) => {
  return (
    <div
      className="flex items-center justify-center shrink-0 w-[60px] h-[60px]
        border-[3px] border-black bg-charade rounded-full cursor-pointer"
    >
      <AppIcon name={icon} />
    </div>
  );
};

export default MainAppBottomNavItem;
