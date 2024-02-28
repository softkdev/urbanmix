import {
  FC,
  PropsWithChildren,
  useContext,
  useMemo,
  useRef,
  useState,
  useEffect,
  useCallback,
} from 'react';
import { useSearchParams } from 'react-router-dom';

import { MainAppHeader } from '@/components/MainAppHeader/MainAppHeader';
import LeaseLifecycleBar from '@/components/LeaseLifecycleBar/LeaseLifecycleBar';
import MainAppFooter from '@/components/MainAppFooter/MainAppFooter';

import { useUIContext } from '@/shared/context/UIContextProvider';
import { AppContextProvider } from '@/shared/context/AppContextProvider';
import { LeaseLifecycle } from '@/shared/enums';

const PrivateLayout: FC<PropsWithChildren> = ({ children }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { leaseLifecycle } = useUIContext();
  const { inspectMode, setInspectMode } = useContext(AppContextProvider);

  const [scrollbar, setScrollbar] = useState(false);

  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const state = searchParams.get('state');

    if (state) {
      if (
        Object.values(LeaseLifecycle).find((item: string) => item === state)
      ) {
        setInspectMode(state as LeaseLifecycle);
      }
    } else {
      setInspectMode(undefined);
    }
  }, [searchParams, setInspectMode]);

  useEffect(() => {
    const elem = ref.current;

    if (elem) {
      new ResizeObserver(() => {
        if (elem?.offsetHeight >= window.innerHeight - 450) {
          setScrollbar(true);
        } else {
          setScrollbar(false);
        }
      }).observe(elem);
    }
  }, []);

  const handleChangeInspect = useCallback(
    (value: LeaseLifecycle | undefined) => {
      setInspectMode(value);
      setSearchParams((prev) => {
        if (value) {
          prev.set('state', value);
        } else {
          prev.delete('state');
        }

        return prev;
      });
    },
    [setInspectMode, setSearchParams]
  );

  const component = useMemo(() => {
    switch (leaseLifecycle.mode) {
      case 'standard': {
        return (
          <LeaseLifecycleBar
            selectedFilter={inspectMode}
            onChange={handleChangeInspect}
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
            onChange={handleChangeInspect}
          />
        );
      }
    }
  }, [
    leaseLifecycle.mode,
    leaseLifecycle.component,
    inspectMode,
    handleChangeInspect,
  ]);

  const sidebarClasses = scrollbar
    ? 'top-[140px]'
    : 'top-1/2 -translate-y-[65%]';

  return (
    <div className="bg-gray-950 flex h-screen w-screen flex-col overflow-hidden ">
      <MainAppHeader />

      <div ref={ref} className={`fixed left-30  z-50 ${sidebarClasses}`}>
        {component}
      </div>

      <div className="flex-1 overflow-auto border-l-[25px] border-tuna pt-20">
        {children}
      </div>

      <MainAppFooter />
    </div>
  );
};

export default PrivateLayout;
