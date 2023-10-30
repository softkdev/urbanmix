import urbanmix from './assets/urbanmix.svg'
import './App.css'
import '@fontsource/roboto/300.css';
import '@fontsource/roboto/400.css';
import '@fontsource/roboto/500.css';
import '@fontsource/roboto/700.css';
import ApartmentTable from './components/ApartmentTable/ApartmentTable'

// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import BuildingModel from './components/BuildingModel/BuildingModel'
import { Paper } from '@mui/material';
import { AppContext, AppContextProvider } from './data/AppContext/AppContextProvider.ts';

// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAyWRxkFT8VOAJ6ujNXD6XcKeEKgyir4BI",
  authDomain: "urbanmix-app.firebaseapp.com",
  projectId: "urbanmix-app",
  storageBucket: "urbanmix-app.appspot.com",
  messagingSenderId: "966102405142",
  appId: "1:966102405142:web:40399ef6a7f1629b6fa537",
  measurementId: "G-SL7JQ6MC2B"
};

// Initialize Firebase
initializeApp(firebaseConfig);

function App() {
  const { value } = AppContext();
  return (
    <AppContextProvider.Provider value={value}>
    <div className="relative w-screen h-screen border-red-500 bg-black">
      <div className="absolute inset-0">
        <img src={urbanmix} alt="alt" className="h-full" />
      </div>
      <div className="absolute inset-40 w-4/5 h-3/5">
        <div className="w-full h-full flex flex-row">
          <div className="w-1/2 h-full">
            <Paper elevation={3} sx={{maxHeight: '100%', overflowY: 'scroll'}}>
              <ApartmentTable />
            </Paper>
          </div>
          <div className="w-1/2 h-full">
            <BuildingModel />
          </div>
        </div>
      </div>
    </div>
    </AppContextProvider.Provider>
  )
}

export default App
