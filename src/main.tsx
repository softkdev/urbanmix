import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

import '@/assets/styles/main.scss';
import { initializeMockData } from './shared/data/mock/mockDataService';

// Initialize mock data if in mock mode
if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
  initializeMockData();
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
