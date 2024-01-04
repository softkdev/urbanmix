import {
  saveUserImp,
  getUserDataByIdImp,
  getProjectByIdImp,
  getAllProjectsImp,
  saveProjectImp,
  deleteProjectImp,
  getUnitHistoryByIdImp,
  getAllUnitsHistoryImp,
  saveUnitHistoryImp,
  deleteUnitHistoryImp,
  getUnitsHistoryByUnitIdImp,
  deleteUnitsHistoryByUnitIdImp,
  uploadGlbFileImp,
} from '@/shared/data/firebase/firebase';
import { Project, UnitHistory } from '../interfaces/Project';

export async function saveUser(userToSave: UserData): Promise<string> {
  return saveUserImp(userToSave);
}

export const getUserDataById = async (
  userId: string
): Promise<UserData | null> => {
  return getUserDataByIdImp(userId);
};

export const getProjectById = async (
  projectId: string
): Promise<Project | null> => {
  return getProjectByIdImp(projectId);
};

export const getAllProjects = async (): Promise<Project[]> => {
  return getAllProjectsImp();
};

export const saveProject = async (projectToSave: Project): Promise<string> => {
  return saveProjectImp(projectToSave);
};

export const deleteProject = async (projectId: string): Promise<boolean> => {
  return deleteProjectImp(projectId);
};

export const getUnitHistoryById = async (
  projectId: string,
  unitHistoryId: string
): Promise<UnitHistory | null> => {
  return getUnitHistoryByIdImp(projectId, unitHistoryId);
};

export const getAllUnitsHistory = async (
  projectId: string
): Promise<UnitHistory[]> => {
  return getAllUnitsHistoryImp(projectId);
};

export const saveUnitHistory = async (
  projectId: string,
  unitHistoryToSave: UnitHistory
): Promise<string> => {
  return saveUnitHistoryImp(projectId, unitHistoryToSave);
};

export const deleteUnitHistory = async (
  projectId: string,
  unitHistoryId: string
): Promise<boolean> => {
  return deleteUnitHistoryImp(projectId, unitHistoryId);
};

export const getUnitsHistoryByUnitId = async (
  projectId: string,
  unitId: string
): Promise<UnitHistory[]> => {
  return getUnitsHistoryByUnitIdImp(projectId, unitId);
};

export const deleteUnitsHistoryByUnitId = async (
  projectId: string,
  unitId: string
): Promise<boolean> => {
  return deleteUnitsHistoryByUnitIdImp(projectId, unitId);
};

export const uploadGlbFile = (
  file: File,
  projectId: string,
  buildingId: string
): Promise<string | null> => {
  return uploadGlbFileImp(file, projectId, buildingId);
};
