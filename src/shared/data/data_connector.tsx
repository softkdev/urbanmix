// Check if we should use mock data
const USE_MOCK_DATA = import.meta.env.VITE_USE_MOCK_DATA === 'true';

// Import the appropriate service
import * as firebaseService from '@/shared/data/firebase/firebase';
import { mockFirebaseService } from '@/shared/data/mock/mockFirebaseService';

// Use mock service if enabled, otherwise use Firebase
const service = USE_MOCK_DATA ? mockFirebaseService : firebaseService;

// Extract functions from the appropriate service
const {
  saveUserImp,
  getAllUsersImp,
  getUserDataByIdImp,
  getProjectByIdImp,
  getProjectsImp,
  saveProjectImp,
  deleteProjectImp,
  uploadGlbFileImp,
  getInspectionByIdImp,
  saveInspectionImp,
  deleteInspectionImp,
  getInspectionsByUnitIdImp,
  deleteInspectionsByUnitIdImp,
  getTeamByNameImp,
  getAllTeamsImp,
  saveTeamImp,
  deleteTeamImp,
  getUnitByIdImp,
  getUnitsByProjectIdImp,
  getUnitsByBuildingIdImp,
  saveUnitImp,
  deleteUnitImp,
  deleteUnitsByProjectIdImp,
  saveUnitsImp,
  saveInspectionsImp,
  getMigrationVersionImp,
  saveMigrationVersionImp,
  saveActionItemImp,
  deleteActionItemImp,
  getActionItemImp,
  getActionsByProjectIdImp,
  getActionsByUnitIdImp,
  getActionItemPayloadImp,
  saveActionItemPayloadImp,
  findConsiderNewInspectionActionImp,
  findInspectionsByStatusImp,
  findCheckInOnInspectionProgressActionsImp,
  findActionItemsByUnitIdAndTitleImp,
  findActionItemsByUnitIdAndCategoryImp,
  getActionItemsImp,
  getActionItemsByBuildingIdImp,
  getActionItemsByUnitIdImp,
  createNewInspectionImp,
  updateUnitImp,
  getActionsImp,
  uploadUnitAttachmentImp,
  sendMessageImp,
} = service;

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
import { InspectionStatus } from '../enums';

export const getActionItemPayload = async (
  id: string
): Promise<ActionItemPayload | null> => {
  return getActionItemPayloadImp(id);
};

export const saveActionItemPayload = async (
  actionItemPayloadToSave: ActionItemPayload
): Promise<string | null> => {
  return saveActionItemPayloadImp(actionItemPayloadToSave);
};

export const getActionItem = async (id: string): Promise<ActionItem | null> => {
  return getActionItemImp(id);
};

export const findConsiderNewInspectionAction = async (
  projectId: string,
  buildingId: number,
  unitId: string,
  updateDate: Date
): Promise<ActionItem[]> => {
  return findConsiderNewInspectionActionImp(
    projectId,
    buildingId,
    unitId,
    updateDate
  );
};

export const findActionItemsByUnitIdAndTitle = async (
  projectId: string,
  buildingId: number,
  unitId: string,
  title: string
): Promise<ActionItem[]> => {
  return findActionItemsByUnitIdAndTitleImp(
    projectId,
    buildingId,
    unitId,
    title
  );
};

export const findActionItemsByUnitIdAndCategory = async (
  projectId: string,
  buildingId: number,
  unitId: string,
  category: ActionItemCategory
): Promise<ActionItem[]> => {
  return findActionItemsByUnitIdAndCategoryImp(
    projectId,
    buildingId,
    unitId,
    category
  );
};

export const findCheckInOnInspectionProgressActions = async (
  projectId: string,
  buildingId: number,
  unitId: string
): Promise<ActionItem[]> => {
  return findCheckInOnInspectionProgressActionsImp(
    projectId,
    buildingId,
    unitId
  );
};

export const saveActionItem = async (
  actionItemToSave: ActionItem
): Promise<string | null> => {
  return saveActionItemImp(actionItemToSave);
};

export const deleteActionItem = async (id: string): Promise<boolean> => {
  return deleteActionItemImp(id);
};

export const getActionsByUnitId = async (
  projectId: string,
  buildingId: number,
  unitId: string
): Promise<ActionItem[]> => {
  return getActionsByUnitIdImp(projectId, buildingId, unitId);
};

export const getActionsByProjectId = async (
  projectId: string
): Promise<ActionItem[]> => {
  return getActionsByProjectIdImp(projectId);
};

export const getActions = async (): Promise<ActionItem[]> => {
  return getActionsImp();
};

export const getUserDataById = async (
  userId: string
): Promise<UserData | null> => {
  return getUserDataByIdImp(userId);
};

export async function saveUser(userToSave: UserData): Promise<string | null> {
  return saveUserImp(userToSave);
}

export const getAllUsers = async (): Promise<UserData[] | null> => {
  return getAllUsersImp();
};

export const getTeamByName = async (name: string): Promise<Team | null> => {
  return getTeamByNameImp(name);
};

export const getAllTeams = async (limits?: number): Promise<Team[] | null> => {
  return getAllTeamsImp(limits);
};

export const saveTeam = async (teamToSave: Team): Promise<string | null> => {
  return saveTeamImp(teamToSave);
};

export const deleteTeam = async (name: string): Promise<boolean> => {
  return deleteTeamImp(name);
};

export const getInspectionById = async (
  projectId: string,
  unitId: string,
  inspectionId: string
): Promise<Inspection | null> => {
  return getInspectionByIdImp(projectId, unitId, inspectionId);
};

export const findScheduledInspection = async (
  projectId: string,
  unitId: string
): Promise<Inspection | null> => {
  const inspections = await findInspectionsByStatusImp(
    projectId,
    unitId,
    InspectionStatus.Scheduled
  );

  if (inspections.length > 0) {
    return inspections[0];
  }

  return null;
};

export const findDraftInspections = async (
  projectId: string,
  unitId: string
): Promise<Inspection[]> => {
  return findInspectionsByStatusImp(projectId, unitId, InspectionStatus.Draft);
};

export const createNewInspection = async (
  projectId: string,
  unitId: string,
  inspectionToSave: Inspection
): Promise<string | null> => {
  return createNewInspectionImp(projectId, unitId, inspectionToSave);
};

export const saveInspection = async (
  projectId: string,
  unitId: string,
  inspectionToSave: Inspection
): Promise<string | null> => {
  return saveInspectionImp(projectId, unitId, inspectionToSave);
};

export const saveInspections = async (
  projectId: string,
  unitId: string,
  inspections: Inspection[]
): Promise<boolean> => {
  return saveInspectionsImp(projectId, unitId, inspections);
};

export const deleteInspection = async (
  projectId: string,
  unitId: string,
  inspectionId: string
): Promise<boolean> => {
  return deleteInspectionImp(projectId, unitId, inspectionId);
};

export const getInspectionsByUnitId = async (
  projectId: string,
  unitId: string
): Promise<Inspection[]> => {
  return getInspectionsByUnitIdImp(projectId, unitId);
};

export const deleteInspectionsByUnitId = async (
  projectId: string,
  unitId: string
): Promise<boolean> => {
  return deleteInspectionsByUnitIdImp(projectId, unitId);
};

export const getUnitById = async (
  projectId: string,
  unitId: string
): Promise<Unit | null> => {
  return getUnitByIdImp(projectId, unitId);
};

export const updateUnit = async (
  projectId: string,
  unitId: string,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  updateData: Record<string, any>
): Promise<void> => {
  return updateUnitImp(projectId, unitId, updateData);
};

export const saveUnit = async (
  projectId: string,
  unitToSave: Unit
): Promise<string | null> => {
  return saveUnitImp(projectId, unitToSave);
};

export const saveUnits = async (
  projectId: string,
  units: Unit[]
): Promise<boolean> => {
  return saveUnitsImp(projectId, units);
};

export const deleteUnit = async (
  projectId: string,
  unitId: string
): Promise<boolean> => {
  return deleteUnitImp(projectId, unitId);
};

export const getUnitsByProjectId = async (
  projectId: string
): Promise<Unit[]> => {
  return getUnitsByProjectIdImp(projectId);
};

export const getUnitsByBuildingId = async (
  projectId: string,
  buildingId: number
): Promise<Unit[]> => {
  return getUnitsByBuildingIdImp(projectId, buildingId);
};

export const deleteUnitsByProjectId = async (
  projectId: string
): Promise<boolean> => {
  return deleteUnitsByProjectIdImp(projectId);
};

export const saveProject = async (
  projectToSave: Project
): Promise<string | null> => {
  return saveProjectImp(projectToSave);
};

export const getProjectById = async (
  projectId: string
): Promise<Project | null> => {
  return getProjectByIdImp(projectId);
};

export const getProjects = async (): Promise<Project[]> => {
  return getProjectsImp();
};

export const deleteProject = async (
  projectId: string,
  archive: boolean = false
): Promise<boolean> => {
  return deleteProjectImp(projectId, archive);
};

export const getMigrationVersion =
  async (): Promise<MigrationVersion | null> => {
    return getMigrationVersionImp();
  };

export const saveMigrationVersion = async (
  migrationVersionToSave: MigrationVersion
): Promise<string | null> => {
  return saveMigrationVersionImp(migrationVersionToSave);
};

export const uploadGlbFile = (
  file: File,
  projectId: string,
  buildingId: string
): Promise<string | null> => {
  return uploadGlbFileImp(file, projectId, buildingId);
};

export const uploadUnitAttachment = (
  file: File,
  filename: string,
  projectId: string,
  buildingId: string
): Promise<string | null> => {
  return uploadUnitAttachmentImp(file, filename, projectId, buildingId);
};

export const getActionItems = async (): Promise<ActionItem[]> => {
  return getActionItemsImp();
};

export const getActionItemsByBuildingId = async (
  projectId: string,
  buildingId: number
): Promise<ActionItem[]> => {
  return getActionItemsByBuildingIdImp(projectId, buildingId);
};

export const getActionItemsByUnitId = async (
  projectId: string,
  buildingId: number,
  unitId: string
): Promise<ActionItem[]> => {
  return getActionItemsByUnitIdImp(projectId, buildingId, unitId);
};

export const sendMessage = ({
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
}) => {
  return sendMessageImp({
    to,
    projectName,
    unitName,
    inspectorName,
    assignerName,
    scheduledDate,
    address,
  });
};
