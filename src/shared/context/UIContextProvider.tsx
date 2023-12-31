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

export interface UIContextModel {
  leaseLifecycleComponent?: ReactNode;
  setLeaseLifecycleComponent: (component?: ReactNode) => void;
}

export const UIContext = createContext<UIContextModel>({
  setLeaseLifecycleComponent: () => {},
});

export function useUIContext(): UIContextModel {
  const context = useContext(UIContext);

  if (context === undefined) {
    throw new Error('useUIContext must be within UIContextProvider');
  }

  return context;
}

export function UIContextProvider({ children }: UIContextProviderProps) {
  const [leaseLifecycleComponent, setLeaseLifecycleComponent] =
    useState<ReactNode | null>();

  const handleSetLeaseLifecycleComponent = useCallback(
    (component?: ReactNode) => {
      setLeaseLifecycleComponent(component);
    },
    []
  );

  const values = useMemo(() => {
    return {
      leaseLifecycleComponent,
      setLeaseLifecycleComponent: handleSetLeaseLifecycleComponent,
    };
  }, [handleSetLeaseLifecycleComponent, leaseLifecycleComponent]);

  return <UIContext.Provider value={values}>{children}</UIContext.Provider>;
}
