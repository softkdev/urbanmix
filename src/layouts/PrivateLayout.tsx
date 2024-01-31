import {
  FC,
  PropsWithChildren,
  useContext,
  useMemo,
  useRef,
  useState,
  useEffect,
} from 'react';
import MainAppHeader from '@/components/MainAppHeader/MainAppHeader';
import LeaseLifecycleBar from '@/components/LeaseLifecycleBar/LeaseLifecycleBar';
import MainAppFooter from '@/components/MainAppFooter/MainAppFooter';

import { useUIContext } from '@/shared/context/UIContextProvider';
import { AppContextProvider } from '@/shared/context/AppContextProvider';

const PrivateLayout: FC<PropsWithChildren> = ({ children }) => {
  const { leaseLifecycle } = useUIContext();
  const { inspectMode, setInspectMode } = useContext(AppContextProvider);

  const [scrollbar, setScrollbar] = useState(false);

  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const elem = ref.current;

    if (elem) {
      new ResizeObserver(() => {
        if (elem?.offsetHeight >= window.innerHeight - 600) {
          setScrollbar(true);
        } else {
          setScrollbar(false);
        }
      }).observe(elem);
    }
  }, []);

  const component = useMemo(() => {
    switch (leaseLifecycle.mode) {
      case 'standard': {
        return (
          <LeaseLifecycleBar
            selectedFilter={inspectMode}
            onChange={setInspectMode}
          />
        );
      }
      case 'none': {
        return null;
      }
      case 'component': {
        return leaseLifecycle.component;
      }
      default: {
        return (
          <LeaseLifecycleBar
            selectedFilter={inspectMode}
            onChange={setInspectMode}
          />
        );
      }
    }
  }, [
    inspectMode,
    leaseLifecycle.component,
    leaseLifecycle.mode,
    setInspectMode,
  ]);

  const sidebarClasses = scrollbar ? 'top-[120px]' : 'top-1/2 -translate-y-1/2';

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden">
      <MainAppHeader />

      <div ref={ref} className={`fixed left-30  z-50 ${sidebarClasses}`}>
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
