import { FC } from 'react';
import AppIcon, { iconTypes } from '@/components/shared/AppIcon/AppIcon';

type Props = {
  icon: keyof typeof iconTypes;
};

const MainAppBottomNavItem: FC<Props> = ({ icon }) => {
  return (
    <div
      className="flex h-[52px] w-[52px] shrink-0 cursor-pointer items-center justify-center
        rounded-full border-[3px] border-black bg-charade hover:opacity-80"
    >
      <AppIcon name={icon} />
    </div>
  );
};

export default MainAppBottomNavItem;
