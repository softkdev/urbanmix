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

// import theDime from '@/shared/data/firebase/TheDime.json';
// import { parseJSONProject } from '@/shared/data/firebase/fakeProjectData';
// import { saveProject } from '@/shared/data/data_connector';

initReporting();

// (async () => {
//   const project = parseJSONProject(theDime);
//   console.log(project);
//   // eslint-disable-next-line no-await-in-loop
//   const savedId = await saveProject(project);
//   console.log(savedId);
// })();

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
