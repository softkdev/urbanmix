import MainAppLayoutPattern from '@/components/MainAppLayoutPattern/MainAppLayoutPattern';
import MainAppNav from '@/components/MainAppNav/MainAppNav';
import MainAppUserInfo from '@/components/MainAppUserInfo/MainAppUserInfo';
import MainAppLogo from '@/components/MainAppLogo/MainAppLogo';

const MainAppHeader = () => {
  const smallSlot = (
    <div className="mt-33">
      <MainAppLogo />
    </div>
  );
  const largeSlot = (
    <div className="flex w-full items-center justify-between">
      <MainAppNav />
      <MainAppUserInfo />
    </div>
  );

  return (
    <div className="relative h-[93px] w-full shrink-0">
      <MainAppLayoutPattern smallSlot={smallSlot} largeSlot={largeSlot} />
    </div>
  );
};

export default MainAppHeader;
