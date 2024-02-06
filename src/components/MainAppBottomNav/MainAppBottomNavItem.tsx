import { FC } from 'react';
import { Tooltip } from '@mui/material';

import AppIcon, { iconTypes } from '@/components/shared/AppIcon/AppIcon';

type Props = {
  icon: keyof typeof iconTypes;
};

const MainAppBottomNavItem: FC<Props> = ({ icon }) => {
  return (
    <Tooltip
      placement="top"
      className="z-[2000]"
      title="The ability to modify the unit checklist is coming soon!"
    >
      <div
        className="flex h-[52px] w-[52px] shrink-0 cursor-pointer items-center justify-center
        rounded-full border-[3px] border-black bg-charade hover:opacity-80"
      >
        <AppIcon name={icon} />
      </div>
    </Tooltip>
  );
};

export default MainAppBottomNavItem;
