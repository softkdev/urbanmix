import { FC, PropsWithChildren } from 'react';
import MainAppHeader from '@/components/MainAppHeader/MainAppHeader';
import LeaseLifecycleBar from '@/components/LeaseLifecycleBar/LeaseLifecycleBar';
import MainAppFooter from '@/components/MainAppFooter/MainAppFooter';

import { useUIContext } from '@/shared/context/UIContextProvider';

const PrivateLayout: FC<PropsWithChildren> = ({ children }) => {
  const { leaseLifecycleComponent } = useUIContext();

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden">
      <MainAppHeader />

      <div className="fixed left-30 top-1/2 z-50 -translate-y-1/2">
        {leaseLifecycleComponent || <LeaseLifecycleBar />}
      </div>

      <div className="flex-1 overflow-auto border-l-[25px] border-tuna bg-black pt-20">
        {children}
      </div>

      <MainAppFooter />
    </div>
  );
};

export default PrivateLayout;
