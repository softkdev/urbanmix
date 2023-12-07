import { FirebaseApp, initializeApp } from 'firebase/app';

const {
  VITE_FIREBASE_APIKEY,
  VITE_FIREBASE_AUTHDOMAIN,
  VITE_FIREBASE_PROJECTID,
  VITE_FIREBASE_STORAGEBUCKET,
  VITE_FIREBASE_MESSAGINGSENDERID,
  VITE_FIREBASE_APPID,
  VITE_FIREBASE_MEASUREMENTID,
  VITE_ENV,
} = import.meta.env;

console.log(VITE_ENV);
const firebaseConfig = {
  apiKey: VITE_FIREBASE_APIKEY as string,
  authDomain: VITE_FIREBASE_AUTHDOMAIN as string,
  projectId: VITE_FIREBASE_PROJECTID as string,
  storageBucket: VITE_FIREBASE_STORAGEBUCKET as string,
  messagingSenderId: VITE_FIREBASE_MESSAGINGSENDERID as string,
  appId: VITE_FIREBASE_APPID as string,
  measurementId: VITE_FIREBASE_MEASUREMENTID as string,
};

const app: FirebaseApp = initializeApp(firebaseConfig);

console.log('Firebase is initiated', app);
