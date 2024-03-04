import {
  ReactNode,
  useContext,
  useMemo,
  useRef,
  useState,
  useEffect,
  useCallback,
} from 'react';
import { useSearchParams } from 'react-router-dom';
import { Stack } from '@mui/material';

import { MainAppHeader } from '@/components/MainAppHeader/MainAppHeader';
import { MainAppSidebar } from '@/components/MainAppSidebar/MainAppSidebar';

import LeaseLifecycleBar from '@/components/LeaseLifecycleBar/LeaseLifecycleBar';

import { useUIContext } from '@/shared/context/UIContextProvider';
import { AppContextProvider } from '@/shared/context/AppContextProvider';
import { LeaseLifecycle } from '@/shared/enums';

export type PrivateLayoutProps = {
  children?: ReactNode;
};

export function PrivateLayout({ children }: PrivateLayoutProps) {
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
    <Stack className="h-screen w-screen overflow-hidden bg-gray-950">
      <MainAppHeader />

      <Stack direction="row" className="h-[calc(100%-62px)] w-full">
        <MainAppSidebar />

        <div className="relative h-full flex-1 overflow-auto">
          <div ref={ref} className={`absolute left-30 z-50 ${sidebarClasses}`}>
            {component}
          </div>

          {children}
        </div>
      </Stack>
    </Stack>
  );
}

export default PrivateLayout;
