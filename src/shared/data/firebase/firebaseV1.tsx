import { FirebaseApp, initializeApp } from 'firebase/app';
import { query, where, orderBy, limit } from 'firebase/firestore';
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

import { Project, Inspection, Team } from '@/shared/interfaces/ProjectV1';

import { reportAppError } from '@/shared/monitoring';

const {
  VITE_FIREBASE_APIKEY,
  VITE_FIREBASE_AUTHDOMAIN,
  VITE_FIREBASE_PROJECTID,
  VITE_FIREBASE_STORAGEBUCKET,
  VITE_FIREBASE_MESSAGINGSENDERID,
  VITE_FIREBASE_APPID,
  VITE_FIREBASE_MEASUREMENTID,
} = import.meta.env;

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

function getDatabase() {
  if (!app) {
    throw Error('Firebase not initiated');
  }

  return {
    users: getFirebaseCollectionRef<UserData>('users'),
    user: (id: string) => getFirebaseDocumentRef<UserData>(`users/${id}`),
    teams: getFirebaseCollectionRef<Team>('teams'),
    team: (id: string) => getFirebaseDocumentRef<Team>(`teams/${id}`),
    projects: getFirebaseCollectionRef<Project>('projects'),
    project: (id: string) => getFirebaseDocumentRef<Project>(`projects/${id}`),
    inspections: (projectId: string) =>
      getFirebaseCollectionRef<Inspection>(`projects/${projectId}/inspections`),
    inspection: (projectId: string, inspectionId: string) =>
      getFirebaseDocumentRef<Inspection>(
        `projects/${projectId}/inspections/${inspectionId}`
      ),
  };
}

export async function getUserDataByIdImp(
  userId: string
): Promise<UserData | null> {
  return getFirebaseDocument(getDatabase().user(userId));
}

export async function saveUserImp(
  userToSave: UserData
): Promise<string | null> {
  return setFirebaseDocument(getDatabase().user(userToSave.id), userToSave);
}

export async function getAllUsersImp(): Promise<UserData[] | null> {
  return getFirebaseDocuments(query(getDatabase().users));
}

export async function getTeamByNameImp(name: string): Promise<Team | null> {
  return getFirebaseDocument(getDatabase().team(name));
}

export async function getAllTeamsImp(limits?: number): Promise<Team[] | null> {
  if (limits === undefined) {
    return getFirebaseDocuments(query(getDatabase().teams));
  }

  return getFirebaseDocuments(
    query(getDatabase().teams, orderBy('name'), limit(limits))
  );
}

export async function saveTeamImp(teamToSave: Team): Promise<string | null> {
  return setFirebaseDocument(getDatabase().team(teamToSave.name), teamToSave);
}

export async function deleteTeamImp(name: string): Promise<boolean> {
  return deleteFirebaseDocument(getDatabase().project(name));
}

export async function getInspectionByIdImp(
  projectId: string,
  inspectionId: string
): Promise<Inspection | null> {
  return getFirebaseDocument(getDatabase().inspection(projectId, inspectionId));
}

export async function saveInspectionImp(
  projectId: string,
  inspectionToSave: Inspection
): Promise<string | null> {
  return setFirebaseDocument(
    getDatabase().inspection(projectId, inspectionToSave.id),
    inspectionToSave
  );
}

export async function saveInspectionsImp(
  projectId: string,
  inspectionToSaves: Inspection[]
): Promise<string[] | null> {
  const promises = inspectionToSaves.map(async (inspection) => {
    return saveInspectionImp(projectId, inspection);
  });

  const results = await Promise.allSettled(promises);

  const inspectionIds: string[] = [];

  const failed = results.filter((promise) => {
    if (promise.status === 'rejected' || promise.value === null) {
      return true;
    }

    inspectionIds.push(promise.value);

    return false;
  });

  if (failed.length > 0) {
    return null;
  }

  return inspectionIds;
}

export async function deleteInspectionImp(
  projectId: string,
  inspectionId: string
): Promise<boolean> {
  return deleteFirebaseDocument(
    getDatabase().inspection(projectId, inspectionId)
  );
}

export async function getInspectionsByUnitIdImp(
  projectId: string,
  unitId: string
): Promise<Inspection[]> {
  return getFirebaseDocuments(
    query(getDatabase().inspections(projectId), where('unitId', '==', unitId))
  );
}

export async function deleteInspectionsByUnitIdImp(
  projectId: string,
  unitId: string
): Promise<boolean> {
  const inspections = await getInspectionsByUnitIdImp(projectId, unitId);

  const promises = inspections.map(async (inspection) => {
    return deleteInspectionImp(projectId, inspection.id);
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

export async function getProjectByIdImp(
  projectId: string
): Promise<Project | null> {
  return getFirebaseDocument(getDatabase().project(projectId));
}

export async function getAllProjectsImp(
  limits?: number
): Promise<Project[] | null> {
  if (limits === undefined) {
    return getFirebaseDocuments(query(getDatabase().projects));
  }

  return getFirebaseDocuments(
    query(getDatabase().projects, orderBy('name'), limit(limits))
  );
}

export async function saveProjectImp(
  projectToSave: Project
): Promise<string | null> {
  return setFirebaseDocument(
    getDatabase().project(projectToSave.id),
    projectToSave
  );
}

export async function deleteProjectImp(projectId: string): Promise<boolean> {
  return deleteFirebaseDocument(getDatabase().project(projectId));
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
    reportAppError(err as Error);
  }

  return null;
}
