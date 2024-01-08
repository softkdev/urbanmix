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

import { Project, Inspection } from '@/shared/interfaces/Project';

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
  const project = await getFirebaseDocument(getDatabase().project(projectId));

  if (!project) {
    return null;
  }

  const newProject: Project = project;

  for (let i = 0; i < project.buildings[0].units.length; i += 1) {
    const inspections: Inspection[] = [];
    const unit = project.buildings[0].units[i];

    for (let j = 0; j < unit.inspections.length; j += 1) {
      const inspectionId = unit.inspections[j] as unknown as string;

      // eslint-disable-next-line no-await-in-loop
      const inspection = await getInspectionByIdImp(project.id, inspectionId);

      if (!inspection) {
        return null;
      }

      inspections.push(inspection);
    }

    newProject.buildings[0].units[i] = {
      ...unit,
      inspections,
    };
  }

  return newProject;
}

export async function getAllProjectsImp(): Promise<Project[] | null> {
  const projects = await getFirebaseDocuments(getDatabase().projects);

  const newProjects: Project[] = projects;

  for (let i = 0; i < projects.length; i += 1) {
    const projectId = projects[i].id;

    // eslint-disable-next-line no-await-in-loop
    const project = await getProjectByIdImp(projectId);

    if (!project) {
      return null;
    }

    newProjects.push(project);
  }

  return newProjects;
}

export async function saveProjectImp(
  projectToSave: Project
): Promise<string | null> {
  const inspections: Inspection[] = [];

  projectToSave.buildings[0].units.forEach((unit) =>
    inspections.push(...unit.inspections)
  );

  const inspectionIds = await saveInspectionsImp(projectToSave.id, inspections);

  if (inspectionIds) {
    return setFirebaseDocument(getDatabase().project(projectToSave.id), {
      ...projectToSave,
      buildings: [
        {
          ...projectToSave.buildings[0],
          units: [
            ...projectToSave.buildings[0].units.map((unit) => ({
              ...unit,
              inspections: unit.inspections.map(
                (inspection) => inspection.id as unknown as Inspection
              ),
            })),
          ],
        },
      ],
    });
  }

  return null;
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
