import React, { createContext, useState } from 'react';

import '@/shared/data/firebase/firebase';
import { LeaseLifecycle } from '@/shared/enums';

export const AppContextProvider = createContext({
  inspectMode: undefined as LeaseLifecycle | undefined,
  setInspectMode: (() => {}) as React.Dispatch<
    React.SetStateAction<LeaseLifecycle | undefined>
  >,
});

export const AppContext = () => {
  const [inspectMode, setInspectMode] = useState<LeaseLifecycle | undefined>();

  return {
    value: {
      inspectMode,
      setInspectMode,
    },
  };
};
