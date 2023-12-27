import { FirebaseApp, initializeApp } from 'firebase/app';
import { query, where } from 'firebase/firestore';
import { getDownloadURL, getStorage, ref, uploadBytes } from 'firebase/storage';
import {
  getFirebaseCollectionRef,
  getFirebaseDocument,
  getFirebaseDocuments,
  getFirebaseDocumentRef,
  setFirebaseDocument,
  deleteFirebaseDocument,
  generateDateTimeString,
} from '@/shared/data/firebase/helpers';
import { Project, UnitHistory } from '@/shared/interfaces/Project';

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
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
const firebaseConfig = {
  apiKey: VITE_FIREBASE_APIKEY,
  authDomain: VITE_FIREBASE_AUTHDOMAIN,
  projectId: VITE_FIREBASE_PROJECTID,
  storageBucket: VITE_FIREBASE_STORAGEBUCKET,
  messagingSenderId: VITE_FIREBASE_MESSAGINGSENDERID,
  appId: VITE_FIREBASE_APPID,
  measurementId: VITE_FIREBASE_MEASUREMENTID,
};
/* eslint-enable @typescript-eslint/no-unsafe-assignment */

const app: FirebaseApp = initializeApp(firebaseConfig);

console.log('Firebase is initiated', app);

function getDatabase() {
  if (!app) {
    throw Error('Firebase not initiated');
  }

  return {
    users: getFirebaseCollectionRef<UserData>('users'),
    user: (id: string) => getFirebaseDocumentRef<UserData>(`users/${id}`),
    projects: getFirebaseCollectionRef<Project>('projects'),
    project: (id: string) => getFirebaseDocumentRef<Project>(`projects/${id}`),
    unitsHistory: (projectId: string) =>
      getFirebaseCollectionRef<UnitHistory>(
        `projects/${projectId}/units_history`
      ),
    unitHistory: (projectId: string, unitHistoryId: string) =>
      getFirebaseDocumentRef<UnitHistory>(
        `projects/${projectId}/units_history/${unitHistoryId}`
      ),
  };
}

export async function getUserDataByIdImp(
  userId: string
): Promise<UserData | null> {
  return getFirebaseDocument(getDatabase().user(userId));
}

export async function saveUserImp(userToSave: UserData): Promise<string> {
  return setFirebaseDocument(getDatabase().user(userToSave.id), userToSave);
}

export async function getProjectByIdImp(
  projectId: string
): Promise<Project | null> {
  return getFirebaseDocument(getDatabase().project(projectId));
}

export async function getAllProjectsImp(): Promise<Project[]> {
  return getFirebaseDocuments(getDatabase().projects);
}

export async function saveProjectImp(projectToSave: Project): Promise<string> {
  return setFirebaseDocument(
    getDatabase().project(projectToSave.id),
    projectToSave
  );
}

export async function deleteProjectImp(projectId: string): Promise<boolean> {
  return deleteFirebaseDocument(getDatabase().project(projectId));
}

export async function getUnitHistoryByIdImp(
  projectId: string,
  unitHistoryId: string
): Promise<UnitHistory | null> {
  return getFirebaseDocument(
    getDatabase().unitHistory(projectId, unitHistoryId)
  );
}

export async function getAllUnitsHistoryImp(
  projectId: string
): Promise<UnitHistory[]> {
  return getFirebaseDocuments(getDatabase().unitsHistory(projectId));
}

export async function saveUnitHistoryImp(
  projectId: string,
  unitHistoryToSave: UnitHistory
): Promise<string> {
  return setFirebaseDocument(
    getDatabase().unitHistory(projectId, unitHistoryToSave.id),
    unitHistoryToSave
  );
}

export async function deleteUnitHistoryImp(
  projectId: string,
  unitHistoryId: string
): Promise<boolean> {
  return deleteFirebaseDocument(
    getDatabase().unitHistory(projectId, unitHistoryId)
  );
}

export async function getUnitsHistoryByUnitIdImp(
  projectId: string,
  unitId: string
): Promise<UnitHistory[]> {
  return getFirebaseDocuments(
    query(getDatabase().unitsHistory(projectId), where('unitId', '==', unitId))
  );
}

export async function deleteUnitsHistoryByUnitIdImp(
  projectId: string,
  unitId: string
): Promise<boolean> {
  const unitsHistory = await getUnitsHistoryByUnitIdImp(projectId, unitId);

  const promises = unitsHistory.map(async (unitHistory) => {
    return deleteUnitHistoryImp(projectId, unitHistory.id);
  });

  const results = await Promise.allSettled(promises);

  const failed = results.filter(
    (promise) => promise.status === 'rejected' || promise.value === false
  );

  if (failed.length > 0) {
    return false;
  }

  return true;
}

export async function uploadGlbFileImp(
  file: File,
  projectId: string,
  buildingId: string
): Promise<string | null> {
  try {
    const storage = getStorage();
    const storageRef = ref(
      storage,
      `projects/${projectId}/${buildingId}/model/${generateDateTimeString()}_${
        file.name
      }`
    );

    await uploadBytes(storageRef, file);

    return await getDownloadURL(storageRef);
  } catch (err) {
    console.log(err);
  }

  return null;
}
