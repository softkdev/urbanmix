import React from 'react';
import { RouterProvider } from 'react-router-dom';
import { ThemeProvider } from '@emotion/react';
import { CssBaseline, StyledEngineProvider } from '@mui/material';
import { AlertProvider } from '@/contexts/Alert/AlertContext';

import router from '@/router';

import muiTheme from '@/mui/mui-reset';

import {
  AppContext,
  AppContextProvider,
} from '@/shared/context/AppContextProvider';
import { initReporting } from '@/shared/monitoring';
import { AuthProvider } from '@/shared/context/AuthProvider';
import { UIContextProvider } from '@/shared/context/UIContextProvider';

initReporting();

const App = () => {
  const { value } = AppContext();

  return (
    <React.StrictMode>
      <StyledEngineProvider injectFirst>
        <ThemeProvider theme={muiTheme}>
          <AlertProvider>
            <AuthProvider>
              <AppContextProvider.Provider value={value}>
                <UIContextProvider>
                  <CssBaseline />
                  <RouterProvider router={router} />
                </UIContextProvider>
              </AppContextProvider.Provider>
            </AuthProvider>
          </AlertProvider>
        </ThemeProvider>
      </StyledEngineProvider>
    </React.StrictMode>
  );
};

export default App;
