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
import { getFunctions, httpsCallable } from 'firebase/functions';
import dayjs from 'dayjs';
import {
  getFirebaseCollectionRef,
  getFirebaseDocument,
  getFirebaseDocuments,
  getFirebaseDocumentRef,
  setFirebaseDocument,
  batchSetFirebaseDocuments,
  deleteFirebaseDocument,
  generateDateTimeString,
  replaceUndefinedWithNull,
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
const functions = getFunctions(app);

function getDatabase() {
  if (!app) {
    throw Error('Firebase not initiated');
  }

  return {
    users: getFirebaseCollectionRef<UserData>('users'),
    user: (id: string) => getFirebaseDocumentRef<UserData>(`users/${id}`),
    teams: getFirebaseCollectionRef<Team>('teams'),
    team: (id: string) => getFirebaseDocumentRef<Team>(`teams/${id}`),
    projects: (isArchive: boolean) =>
      getFirebaseCollectionRef<Project>(
        isArchive ? 'projects_archive' : 'projects'
      ),
    project: (isArchive: boolean, id: string) =>
      getFirebaseDocumentRef<Project>(
        `${isArchive ? 'projects_archive' : 'projects'}/${id}`
      ),
    units: (isArchive: boolean, projectId: string) =>
      getFirebaseCollectionRef<Unit>(
        `${isArchive ? 'projects_archive' : 'projects'}/${projectId}/units`
      ),
    unit: (isArchive: boolean, projectId: string, unitId: string) =>
      getFirebaseDocumentRef<Unit>(
        `${
          isArchive ? 'projects_archive' : 'projects'
        }/${projectId}/units/${unitId}`
      ),
    inspections: (isArchive: boolean, projectId: string, unitId: string) =>
      getFirebaseCollectionRef<Inspection>(
        `${
          isArchive ? 'projects_archive' : 'projects'
        }/${projectId}/units/${unitId}/inspections`
      ),
    inspection: (
      isArchive: boolean,
      projectId: string,
      unitId: string,
      inspectionId: string
    ) =>
      getFirebaseDocumentRef<Inspection>(
        `${
          isArchive ? 'projects_archive' : 'projects'
        }/${projectId}/units/${unitId}/inspections/${inspectionId}`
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
  return deleteFirebaseDocument(getDatabase().team(name));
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
  inspectionId: string,
  archive: boolean = false
): Promise<Inspection | null> {
  return getFirebaseDocument(
    getDatabase().inspection(archive, projectId, unitId, inspectionId)
  );
}

export async function findInspectionsByStatusImp(
  projectId: string,
  unitId: string,
  status: InspectionStatus,
  archive: boolean = false
): Promise<Inspection[]> {
  return getFirebaseDocuments(
    query(
      getDatabase().inspections(archive, projectId, unitId),
      where('status', '==', status),
      orderBy('updateDate', 'desc'),
      orderBy('createDate', 'desc')
    )
  );
}

export async function saveInspectionImp(
  projectId: string,
  unitId: string,
  inspectionToSave: Inspection,
  archive: boolean = false
): Promise<string | null> {
  return setFirebaseDocument(
    getDatabase().inspection(archive, projectId, unitId, inspectionToSave.id),
    inspectionToSave
  );
}

export async function saveInspectionsImp(
  projectId: string,
  unitId: string,
  inspectionToSaves: Inspection[],
  archive: boolean = false
): Promise<boolean> {
  return batchSetFirebaseDocuments(
    inspectionToSaves.map((inspection) => ({
      docRef: getDatabase().inspection(
        archive,
        projectId,
        unitId,
        inspection.id
      ),
      data: inspection,
    }))
  );
}

export async function deleteInspectionImp(
  projectId: string,
  unitId: string,
  inspectionId: string,
  archive: boolean = false
): Promise<boolean> {
  return deleteFirebaseDocument(
    getDatabase().inspection(archive, projectId, unitId, inspectionId)
  );
}

export async function getInspectionsByUnitIdImp(
  projectId: string,
  unitId: string,
  archive: boolean = false
): Promise<Inspection[]> {
  return getFirebaseDocuments(
    query(
      getDatabase().inspections(archive, projectId, unitId),
      orderBy('updateDate', 'desc'),
      orderBy('createDate', 'desc')
    )
  );
}

export async function deleteInspectionsByUnitIdImp(
  projectId: string,
  unitId: string,
  archive: boolean = false
): Promise<boolean> {
  const inspections = await getInspectionsByUnitIdImp(projectId, unitId);

  if (archive) {
    await saveInspectionsImp(projectId, unitId, inspections, true);
  }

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
  projectId: string,
  archive: boolean = false
): Promise<Project | null> {
  return getFirebaseDocument(getDatabase().project(archive, projectId));
}

export async function saveProjectImp(
  projectToSave: Project,
  archive: boolean = false
): Promise<string | null> {
  return setFirebaseDocument(
    getDatabase().project(archive, projectToSave.id),
    projectToSave
  );
}

export async function getUnitByIdImp(
  projectId: string,
  unitId: string,
  archive: boolean = false
): Promise<Unit | null> {
  return getFirebaseDocument(getDatabase().unit(archive, projectId, unitId));
}

export async function getUnitsByProjectIdImp(
  projectId: string,
  archive: boolean = false
): Promise<Unit[]> {
  return getFirebaseDocuments(query(getDatabase().units(archive, projectId)));
}

export async function getUnitsByBuildingIdImp(
  projectId: string,
  buildingId: number,
  archive: boolean = false
): Promise<Unit[]> {
  return getFirebaseDocuments(
    query(
      getDatabase().units(archive, projectId),
      where('buildingId', '==', buildingId)
    )
  );
}

export function updateUnitImp(
  projectId: string,
  unitId: string,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  update: Record<string, any>,
  archive: boolean = false
): Promise<void> {
  const cleanData = replaceUndefinedWithNull(update);

  const unitRef = getDatabase().unit(archive, projectId, unitId);

  return updateDoc(unitRef, cleanData);
}

export async function saveUnitImp(
  projectId: string,
  unitToSave: Unit,
  archive: boolean = false
): Promise<string | null> {
  const project = await getProjectByIdImp(projectId);

  if (!project) {
    return null;
  }

  const oldUnit = await getUnitByIdImp(projectId, unitToSave.id);

  if (oldUnit) {
    const updateData: Record<string, unknown> = { ...unitToSave };

    delete updateData.lastInspectionId;

    await updateUnitImp(projectId, unitToSave.id, updateData);
  } else {
    const newUnitId = await setFirebaseDocument(
      getDatabase().unit(archive, projectId, unitToSave.id),
      unitToSave
    );

    if (newUnitId === null) {
      return null;
    }
  }

  return unitToSave.id;
}

export async function saveUnitsImp(
  projectId: string,
  units: Unit[],
  archive: boolean = false
): Promise<boolean> {
  return batchSetFirebaseDocuments(
    units.map((unit) => ({
      docRef: getDatabase().unit(archive, projectId, unit.id),
      data: unit,
    }))
  );
}

export async function deleteUnitImp(
  projectId: string,
  unitId: string,
  archive: boolean = false
): Promise<boolean> {
  const project = await getProjectByIdImp(projectId);

  if (!project) {
    return false;
  }

  const oldUnit = await getUnitByIdImp(projectId, unitId);

  if (!oldUnit) {
    return true;
  }

  const completed = await deleteInspectionsByUnitIdImp(
    projectId,
    unitId,
    archive
  );

  if (!completed) {
    return false;
  }

  return deleteFirebaseDocument(getDatabase().unit(false, projectId, unitId));
}

export async function deleteUnitsByProjectIdImp(
  projectId: string,
  archive?: boolean
): Promise<boolean> {
  const units = await getUnitsByProjectIdImp(projectId);

  if (archive) {
    await saveUnitsImp(projectId, units, true);
  }

  const promises = units.map(async (unit) => {
    return deleteUnitImp(projectId, unit.id, archive);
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

export async function getProjectsImp(
  archive: boolean = false
): Promise<Project[]> {
  return getFirebaseDocuments(query(getDatabase().projects(archive)));
}

export async function deleteProjectImp(
  projectId: string,
  archive: boolean = false
): Promise<boolean> {
  if (archive) {
    const project = await getProjectByIdImp(projectId);

    if (!project) {
      return false;
    }

    await saveProjectImp(project, true);
  }

  const completed = await deleteUnitsByProjectIdImp(projectId, archive);

  if (!completed) {
    return false;
  }

  return deleteFirebaseDocument(getDatabase().project(false, projectId));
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
  const unitRef = getDatabase().unit(false, projectId, unitId);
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
          false,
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

export async function sendMessageImp({
  to,
  projectName,
  unitName,
  inspectorName,
  assignerName,
  scheduledDate,
  address,
}: {
  to: string;
  projectName: string;
  unitName: string;
  inspectorName: string;
  assignerName: string;
  scheduledDate: Date;
  address: string;
}) {
  return httpsCallable(
    functions,
    'sendMessage'
  )({
    to,
    projectName,
    unitName,
    inspectorName,
    assignerName,
    scheduledDateString: dayjs(scheduledDate).format('MM/DD/YYYY'),
    address,
  }).then((data) => data.data as { success: boolean });
}
