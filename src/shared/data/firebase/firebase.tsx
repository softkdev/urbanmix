/* eslint-disable max-len */
import { FirebaseApp, initializeApp } from 'firebase/app';
import { getFirebaseCollectionRef, getFirebaseDocumentRef } from "@/shared/data/firebase/helpers.tsx";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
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
// TODO: urbanmix dev firebase
// const firebaseConfig = {
//   apiKey: VITE_FIREBASE_APIKEY,
//   authDomain: VITE_FIREBASE_AUTHDOMAIN,
//   projectId: VITE_FIREBASE_PROJECTID,
//   storageBucket: VITE_FIREBASE_STORAGEBUCKET,
//   messagingSenderId: VITE_FIREBASE_MESSAGINGSENDERID,
//   appId: VITE_FIREBASE_APPID,
//   measurementId: VITE_FIREBASE_MEASUREMENTID,
// };

const firebaseConfig = {
  apiKey: "AIzaSyAyWRxkFT8VOAJ6ujNXD6XcKeEKgyir4BI",
  authDomain: "urbanmix-app.firebaseapp.com",
  projectId: "urbanmix-app",
  storageBucket: "urbanmix-app.appspot.com",
  messagingSenderId: "966102405142",
  appId: "1:966102405142:web:40399ef6a7f1629b6fa537",
  measurementId: "G-SL7JQ6MC2B"
};

const app: FirebaseApp = initializeApp(firebaseConfig);

console.log("Firebase is initiated", app)

function getDatabase() {
  if (!app) {
    throw Error('Firebase not initiated');
  }

  return {
    users: getFirebaseCollectionRef<UserData>('users'),
    user: (id: string) => getFirebaseDocumentRef<UserData>(`users/${id}`),
  };
}
