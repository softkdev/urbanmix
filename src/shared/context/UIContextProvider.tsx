import {
  ReactNode,
  useState,
  useContext,
  createContext,
  useMemo,
  useCallback,
} from 'react';

export interface UIContextProviderProps {
  children: ReactNode | null;
}

type LeaseLifecycleMode = {
  mode: 'standard' | 'none' | 'component';
  component?: ReactNode;
};

export interface UIContextModel {
  leaseLifecycle: LeaseLifecycleMode;
  setLeaseLifecycle: (component: LeaseLifecycleMode) => void;
}

export const UIContext = createContext<UIContextModel>({
  setLeaseLifecycle: () => {},
  leaseLifecycle: {
    mode: 'standard',
  },
});

export function useUIContext(): UIContextModel {
  const context = useContext(UIContext);

  if (context === undefined) {
    throw new Error('useUIContext must be within UIContextProvider');
  }

  return context;
}

export function UIContextProvider({ children }: UIContextProviderProps) {
  const [leaseLifecycle, setLeaseLifecycle] = useState<LeaseLifecycleMode>({
    mode: 'standard',
  });

  const handleSetLeaseLifecycle = useCallback(
    (component: LeaseLifecycleMode) => {
      setLeaseLifecycle(component);
    },
    []
  );

  const values = useMemo(() => {
    return {
      leaseLifecycle,
      setLeaseLifecycle: handleSetLeaseLifecycle,
    };
  }, [handleSetLeaseLifecycle, leaseLifecycle]);

  return <UIContext.Provider value={values}>{children}</UIContext.Provider>;
}
