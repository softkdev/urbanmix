import { iconTypes } from '@/components/shared/AppIcon/AppIcon';
import MainAppBottomNavItem from './MainAppBottomNavItem';

const MainAppBottomNav = () => {
  const items: { icon: keyof typeof iconTypes }[] = [
    { icon: 'document' },
    { icon: 'calendar' },
    { icon: 'folder' },
    { icon: 'activity' },
  ];

  return (
    <div className="mx-auto flex max-w-[400px] items-center justify-between gap-8 pl-20">
      {...items.map((i) => <MainAppBottomNavItem icon={i.icon} />)}
    </div>
  );
};

export default MainAppBottomNav;
