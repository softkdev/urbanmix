import { FirebaseApp, initializeApp } from 'firebase/app';
import {
  query,
  where,
  orderBy,
  limit,
  runTransaction,
  getFirestore,
  increment,
  updateDoc,
} from 'firebase/firestore';
import { getDownloadURL, getStorage, ref, uploadBytes } from 'firebase/storage';
import {
  getFirebaseCollectionRef,
  getFirebaseDocument,
  getFirebaseDocuments,
  getFirebaseDocumentRef,
  setFirebaseDocument,
  batchSetFirebaseDocuments,
  deleteFirebaseDocument,
  generateDateTimeString,
} from '@/shared/data/firebase/helpers';

import {
  Project,
  Unit,
  Inspection,
  Team,
  ActionItem,
  ActionItemPayload,
  ActionItemCategory,
} from '@/shared/interfaces/Project';
import { MigrationVersion } from '@/shared/interfaces/Migration';
import { reportAppError } from '@/shared/monitoring';
import { actionTitles } from '@/shared/constants';
import { InspectionStatus } from '@/shared/enums';

import {
  updateUnitSummaryByDeletingUnit,
  updateUnitSummaryByUpsertingUnit,
} from './summaryUpdators';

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
    units: (projectId: string) =>
      getFirebaseCollectionRef<Unit>(`projects/${projectId}/units`),
    unit: (projectId: string, unitId: string) =>
      getFirebaseDocumentRef<Unit>(`projects/${projectId}/units/${unitId}`),
    inspections: (projectId: string, unitId: string) =>
      getFirebaseCollectionRef<Inspection>(
        `projects/${projectId}/units/${unitId}/inspections`
      ),
    inspection: (projectId: string, unitId: string, inspectionId: string) =>
      getFirebaseDocumentRef<Inspection>(
        `projects/${projectId}/units/${unitId}/inspections/${inspectionId}`
      ),
    migration: getFirebaseDocumentRef<MigrationVersion>(`settings/migration`),
    actionItems: getFirebaseCollectionRef<ActionItem>('action_items'),
    actionItem: (id: string) =>
      getFirebaseDocumentRef<ActionItem>(`action_items/${id}`),
    actionItemPayload: (id: string) =>
      getFirebaseDocumentRef<ActionItemPayload>(`action_item_payloads/${id}`),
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

export async function getActionItemPayloadImp(
  id: string
): Promise<ActionItemPayload | null> {
  return getFirebaseDocument(getDatabase().actionItemPayload(id));
}

export async function saveActionItemPayloadImp(
  actionItemPayloadToSave: ActionItemPayload
): Promise<string | null> {
  return setFirebaseDocument(
    getDatabase().actionItemPayload(actionItemPayloadToSave.id),
    actionItemPayloadToSave
  );
}

export async function getActionItemImp(id: string): Promise<ActionItem | null> {
  return getFirebaseDocument(getDatabase().actionItem(id));
}

export async function findConsiderNewInspectionActionImp(
  projectId: string,
  buildingId: number,
  unitId: string,
  updateDate: Date
): Promise<ActionItem[]> {
  return getFirebaseDocuments(
    query(
      getDatabase().actionItems,
      where('projectId', '==', projectId),
      where('buildingId', '==', buildingId),
      where('unitId', '==', unitId),
      where('title', '==', actionTitles.considerNewInspeciton),
      where('updateDate', '>=', updateDate),
      orderBy('updateDate', 'desc'),
      orderBy('createDate', 'desc')
    )
  );
}

export async function findActionItemsByUnitIdAndTitleImp(
  projectId: string,
  buildingId: number,
  unitId: string,
  title: string
): Promise<ActionItem[]> {
  return getFirebaseDocuments(
    query(
      getDatabase().actionItems,
      where('projectId', '==', projectId),
      where('buildingId', '==', buildingId),
      where('unitId', '==', unitId),
      where('title', '==', title),
      orderBy('updateDate', 'desc'),
      orderBy('createDate', 'desc')
    )
  );
}

export async function findActionItemsByUnitIdAndCategoryImp(
  projectId: string,
  buildingId: number,
  unitId: string,
  category: ActionItemCategory
): Promise<ActionItem[]> {
  return getFirebaseDocuments(
    query(
      getDatabase().actionItems,
      where('projectId', '==', projectId),
      where('buildingId', '==', buildingId),
      where('unitId', '==', unitId),
      where('category', '==', category),
      orderBy('updateDate', 'desc'),
      orderBy('createDate', 'desc')
    )
  );
}

export async function findCheckInOnInspectionProgressActionsImp(
  projectId: string,
  buildingId: number,
  unitId: string
): Promise<ActionItem[]> {
  return getFirebaseDocuments(
    query(
      getDatabase().actionItems,
      where('projectId', '==', projectId),
      where('buildingId', '==', buildingId),
      where('unitId', '==', unitId),
      where('title', '==', actionTitles.checkInOnInspectionProgress),
      orderBy('updateDate', 'desc'),
      orderBy('createDate', 'desc')
    )
  );
}

export async function saveActionItemImp(
  actionItemToSave: ActionItem
): Promise<string | null> {
  return setFirebaseDocument(
    getDatabase().actionItem(actionItemToSave.id),
    actionItemToSave
  );
}

export async function deleteActionItemImp(id: string): Promise<boolean> {
  return deleteFirebaseDocument(getDatabase().actionItem(id));
}

export async function getActionsByUnitIdImp(
  projectId: string,
  buildingId: number,
  unitId: string
): Promise<ActionItem[]> {
  return getFirebaseDocuments(
    query(
      getDatabase().actionItems,
      where('projectId', '==', projectId),
      where('buildingId', '==', buildingId),
      where('unitId', '==', unitId),
      orderBy('updateDate', 'desc'),
      orderBy('createDate', 'desc')
    )
  );
}

export async function getActionsByProjectIdImp(
  projectId: string
): Promise<ActionItem[]> {
  return getFirebaseDocuments(
    query(
      getDatabase().actionItems,
      where('projectId', '==', projectId),
      orderBy('updateDate', 'desc'),
      orderBy('createDate', 'desc')
    )
  );
}

export async function getActionsImp(): Promise<ActionItem[]> {
  return getFirebaseDocuments(
    query(
      getDatabase().actionItems,
      orderBy('updateDate', 'desc'),
      orderBy('createDate', 'desc')
    )
  );
}

export async function getInspectionByIdImp(
  projectId: string,
  unitId: string,
  inspectionId: string
): Promise<Inspection | null> {
  return getFirebaseDocument(
    getDatabase().inspection(projectId, unitId, inspectionId)
  );
}

export async function findInspectionsByStatusImp(
  projectId: string,
  unitId: string,
  status: InspectionStatus
): Promise<Inspection[]> {
  return getFirebaseDocuments(
    query(
      getDatabase().inspections(projectId, unitId),
      where('status', '==', status),
      orderBy('updateDate', 'desc'),
      orderBy('createDate', 'desc')
    )
  );
}

export async function saveInspectionImp(
  projectId: string,
  unitId: string,
  inspectionToSave: Inspection
): Promise<string | null> {
  return setFirebaseDocument(
    getDatabase().inspection(projectId, unitId, inspectionToSave.id),
    inspectionToSave
  );
}

export async function saveInspectionsImp(
  projectId: string,
  unitId: string,
  inspectionToSaves: Inspection[]
): Promise<boolean> {
  return batchSetFirebaseDocuments(
    inspectionToSaves.map((inspection) => ({
      docRef: getDatabase().inspection(projectId, unitId, inspection.id),
      data: inspection,
    }))
  );
}

export async function deleteInspectionImp(
  projectId: string,
  unitId: string,
  inspectionId: string
): Promise<boolean> {
  return deleteFirebaseDocument(
    getDatabase().inspection(projectId, unitId, inspectionId)
  );
}

export async function getInspectionsByUnitIdImp(
  projectId: string,
  unitId: string
): Promise<Inspection[]> {
  return getFirebaseDocuments(
    query(
      getDatabase().inspections(projectId, unitId),
      orderBy('updateDate', 'desc'),
      orderBy('createDate', 'desc')
    )
  );
}

export async function deleteInspectionsByUnitIdImp(
  projectId: string,
  unitId: string
): Promise<boolean> {
  const inspections = await getInspectionsByUnitIdImp(projectId, unitId);

  const promises = inspections.map(async (inspection) => {
    return deleteInspectionImp(projectId, unitId, inspection.id);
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

export async function saveProjectImp(
  projectToSave: Project
): Promise<string | null> {
  return setFirebaseDocument(
    getDatabase().project(projectToSave.id),
    projectToSave
  );
}

export async function getUnitByIdImp(
  projectId: string,
  unitId: string
): Promise<Unit | null> {
  return getFirebaseDocument(getDatabase().unit(projectId, unitId));
}

export async function getUnitsByProjectIdImp(
  projectId: string
): Promise<Unit[]> {
  return getFirebaseDocuments(query(getDatabase().units(projectId)));
}

export async function getUnitsByBuildingIdImp(
  projectId: string,
  buildingId: number
): Promise<Unit[]> {
  return getFirebaseDocuments(
    query(getDatabase().units(projectId), where('buildingId', '==', buildingId))
  );
}

export function updateUnitImp(
  projectId: string,
  unitId: string,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  update: Record<string, any>
): Promise<void> {
  const unitRef = getDatabase().unit(projectId, unitId);
  return updateDoc(unitRef, update);
}

export async function saveUnitImp(
  projectId: string,
  unitToSave: Unit
): Promise<string | null> {
  const project = await getProjectByIdImp(projectId);

  if (!project) {
    return null;
  }

  const oldUnit = await getUnitByIdImp(projectId, unitToSave.id);

  const newUnitId = await setFirebaseDocument(
    getDatabase().unit(projectId, unitToSave.id),
    unitToSave
  );

  if (newUnitId === null) {
    return null;
  }

  const updatedProject = updateUnitSummaryByUpsertingUnit(
    project,
    oldUnit,
    unitToSave
  );

  saveProjectImp(updatedProject);

  return newUnitId;
}

export async function saveUnitsImp(
  projectId: string,
  units: Unit[]
): Promise<boolean> {
  return batchSetFirebaseDocuments(
    units.map((unit) => ({
      docRef: getDatabase().unit(projectId, unit.id),
      data: unit,
    }))
  );
}

export async function deleteUnitImp(
  projectId: string,
  unitId: string
): Promise<boolean> {
  const project = await getProjectByIdImp(projectId);

  if (!project) {
    return false;
  }

  const oldUnit = await getUnitByIdImp(projectId, unitId);

  if (!oldUnit) {
    return true;
  }

  const completed = await deleteInspectionsByUnitIdImp(projectId, unitId);

  if (!completed) {
    return false;
  }

  const updatedProject = updateUnitSummaryByDeletingUnit(project, oldUnit);

  saveProjectImp(updatedProject);

  return deleteFirebaseDocument(getDatabase().unit(projectId, unitId));
}

export async function deleteUnitsByProjectIdImp(
  projectId: string
): Promise<boolean> {
  const units = await getUnitsByProjectIdImp(projectId);

  const promises = units.map(async (unit) => {
    return deleteUnitImp(projectId, unit.id);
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

export async function getProjectsImp(): Promise<Project[]> {
  return getFirebaseDocuments(query(getDatabase().projects));
}

export async function deleteProjectImp(projectId: string): Promise<boolean> {
  const completed = await deleteUnitsByProjectIdImp(projectId);

  if (!completed) {
    return false;
  }

  return deleteFirebaseDocument(getDatabase().project(projectId));
}

export async function getMigrationVersionImp(): Promise<MigrationVersion | null> {
  return getFirebaseDocument(getDatabase().migration);
}

export async function saveMigrationVersionImp(
  migrationVersionToSave: MigrationVersion
): Promise<string | null> {
  return setFirebaseDocument(getDatabase().migration, migrationVersionToSave);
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

export async function uploadUnitAttachmentImp(
  file: File,
  filename: string,
  projectId: string,
  buildingId: string
): Promise<string | null> {
  try {
    const storage = getStorage();
    const storageRef = ref(
      storage,
      `projects/${projectId}/${buildingId}/files/${generateDateTimeString()}_${filename}`
    );

    await uploadBytes(storageRef, file);

    return await getDownloadURL(storageRef);
  } catch (err) {
    reportAppError(err as Error);
  }

  return null;
}

export async function getActionItemsImp(): Promise<ActionItem[]> {
  return getFirebaseDocuments(query(getDatabase().actionItems));
}

export async function getActionItemsByBuildingIdImp(
  projectId: string,
  buildingId: number
): Promise<ActionItem[]> {
  return getFirebaseDocuments(
    query(
      getDatabase().actionItems,
      where('projectId', '==', projectId),
      where('buildingId', '==', buildingId),
      orderBy('unitId', 'asc'),
      orderBy('updateDate', 'desc'),
      orderBy('createDate', 'desc')
    )
  );
}

export async function getActionItemsByUnitIdImp(
  projectId: string,
  buildingId: number,
  unitId: string
): Promise<ActionItem[]> {
  return getFirebaseDocuments(
    query(
      getDatabase().actionItems,
      where('projectId', '==', projectId),
      where('buildingId', '==', buildingId),
      where('unitId', '==', unitId),
      orderBy('updateDate', 'desc'),
      orderBy('createDate', 'desc')
    )
  );
}

export async function createNewInspectionImp(
  projectId: string,
  unitId: string,
  inspectionToSave: Inspection
): Promise<string | null> {
  const unitRef = getDatabase().unit(projectId, unitId);
  try {
    const newInspectionId = await runTransaction(
      getFirestore(),
      async (transaction) => {
        const unitSnap = await transaction.get(unitRef);
        const unitData = unitSnap.data();
        const lastInspectionId = unitData?.lastInspectionId || 0;
        const nextInspectionId = `INS_${lastInspectionId + 1}`;
        const inspectionData = {
          ...inspectionToSave,
          id: nextInspectionId,
        };
        const inspectionRef = getDatabase().inspection(
          projectId,
          unitId,
          nextInspectionId
        );

        transaction.set(inspectionRef, inspectionData);
        transaction.update(unitRef, {
          lastInspectionId: increment(1),
        });

        return nextInspectionId;
      }
    );
    return newInspectionId;
  } catch (err) {
    reportAppError(err as Error);
  }
  return null;
}
