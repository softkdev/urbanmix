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
    <div className="flex items-center justify-between max-w-[400px] mx-auto gap-10 pb-10 pl-20">
      {...items.map((i) => <MainAppBottomNavItem icon={i.icon} />)}
    </div>
  );
};

export default MainAppBottomNav;
