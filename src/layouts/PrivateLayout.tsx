import { FC, PropsWithChildren, useContext, useMemo } from 'react';
import MainAppHeader from '@/components/MainAppHeader/MainAppHeader';
import LeaseLifecycleBar from '@/components/LeaseLifecycleBar/LeaseLifecycleBar';
import MainAppFooter from '@/components/MainAppFooter/MainAppFooter';

import { useUIContext } from '@/shared/context/UIContextProvider';
import { AppContextProvider } from '@/shared/context/AppContextProvider';

const PrivateLayout: FC<PropsWithChildren> = ({ children }) => {
  const { leaseLifecycle } = useUIContext();
  const { setInspectMode } = useContext(AppContextProvider);

  const component = useMemo(() => {
    switch (leaseLifecycle.mode) {
      case 'standard': {
        return <LeaseLifecycleBar onChange={setInspectMode} />;
      }
      case 'none': {
        return null;
      }
      case 'component': {
        return leaseLifecycle.component;
      }
      default: {
        return <LeaseLifecycleBar onChange={setInspectMode} />;
      }
    }
  }, [leaseLifecycle, setInspectMode]);

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden">
      <MainAppHeader />

      <div className="fixed left-30 top-[43%] z-50 -translate-y-1/2">
        {component}
      </div>

      <div className="flex-1 overflow-auto border-l-[25px] border-tuna bg-black pt-20">
        {children}
      </div>

      <MainAppFooter />
    </div>
  );
};

export default PrivateLayout;
