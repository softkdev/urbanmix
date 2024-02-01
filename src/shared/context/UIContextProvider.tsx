import {
  ReactNode,
  useState,
  useContext,
  createContext,
  useMemo,
  useCallback,
} from 'react';
import { Backdrop } from '@mui/material';
import { v4 as uuidv4 } from 'uuid';

import { Loader } from '@/components/Loader/Loader';

export interface UIContextProviderProps {
  children: ReactNode | null;
}

type LeaseLifecycleMode = {
  mode: 'standard' | 'none' | 'component';
  component?: ReactNode;
};

type LoadingStack = {
  id: string;
  title?: string;
  description?: string;
  loader?: ReactNode;
  onCancel?: () => void;
};

export interface UIContextModel {
  leaseLifecycle: LeaseLifecycleMode;
  setLeaseLifecycle: (component: LeaseLifecycleMode) => void;
  createLoading: (props: LoadingStack) => void;
  removeLoading: (id: string) => void;
}

export const UIContext = createContext<UIContextModel>({
  setLeaseLifecycle: () => {},
  leaseLifecycle: {
    mode: 'standard',
  },
  createLoading: (_props: LoadingStack) => {},
  removeLoading: (_id: string) => {},
});

export function useUIContext(): UIContextModel {
  const context = useContext(UIContext);

  if (context === undefined) {
    throw new Error('useUIContext must be within UIContextProvider');
  }

  return context;
}

export function useLoading() {
  const { createLoading, removeLoading } = useUIContext();

  const create = useCallback(() => {
    const id = uuidv4();

    return {
      startLoading: (props: Omit<LoadingStack, 'id'>) => {
        createLoading({ id, ...props });
      },
      stopLoading: () => {
        removeLoading(id);
      },
    };
  }, [createLoading, removeLoading]);

  return { createLoading: create };
}

export function UIContextProvider({ children }: UIContextProviderProps) {
  const [leaseLifecycle, setLeaseLifecycle] = useState<LeaseLifecycleMode>({
    mode: 'standard',
  });
  const [loadingStack, setLoadingStack] = useState<LoadingStack[]>([]);

  const handleSetLeaseLifecycle = useCallback(
    (component: LeaseLifecycleMode) => {
      setLeaseLifecycle(component);
    },
    []
  );

  const createLoading = useCallback((loading: LoadingStack) => {
    setLoadingStack((prevStack) => [
      ...prevStack.filter((item) => item.id !== loading.id),
      loading,
    ]);
  }, []);

  const removeLoading = useCallback((id: string) => {
    setLoadingStack((prevStack) => [
      ...prevStack.filter((item) => item.id !== id),
    ]);
  }, []);

  const values = useMemo(() => {
    return {
      leaseLifecycle,
      setLeaseLifecycle: handleSetLeaseLifecycle,
      createLoading,
      removeLoading,
    };
  }, [createLoading, handleSetLeaseLifecycle, leaseLifecycle, removeLoading]);

  return (
    <UIContext.Provider value={values}>
      {children}

      <Backdrop sx={{ zIndex: 2000 }} open={loadingStack.length > 0}>
        <Loader {...loadingStack[loadingStack.length - 1]} center />
      </Backdrop>
    </UIContext.Provider>
  );
}
