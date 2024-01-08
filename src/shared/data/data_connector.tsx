import {
  saveUserImp,
  getUserDataByIdImp,
  getProjectByIdImp,
  getAllProjectsImp,
  saveProjectImp,
  deleteProjectImp,
  uploadGlbFileImp,
  getInspectionByIdImp,
  saveInspectionImp,
  deleteInspectionImp,
  getInspectionsByUnitIdImp,
  deleteInspectionsByUnitIdImp,
} from '@/shared/data/firebase/firebase';

import { Project, Inspection } from '@/shared/interfaces/Project';

export async function saveUser(userToSave: UserData): Promise<string | null> {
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

export const getAllProjects = async (): Promise<Project[] | null> => {
  return getAllProjectsImp();
};

export const saveProject = async (
  projectToSave: Project
): Promise<string | null> => {
  return saveProjectImp(projectToSave);
};

export const deleteProject = async (projectId: string): Promise<boolean> => {
  return deleteProjectImp(projectId);
};

export const getInspectionById = async (
  projectId: string,
  inspectionId: string
): Promise<Inspection | null> => {
  return getInspectionByIdImp(projectId, inspectionId);
};

export const saveInspection = async (
  projectId: string,
  inspectionToSave: Inspection
): Promise<string | null> => {
  return saveInspectionImp(projectId, inspectionToSave);
};

export const deleteInspection = async (
  projectId: string,
  inspectionId: string
): Promise<boolean> => {
  return deleteInspectionImp(projectId, inspectionId);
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

export const uploadGlbFile = (
  file: File,
  projectId: string,
  buildingId: string
): Promise<string | null> => {
  return uploadGlbFileImp(file, projectId, buildingId);
};
