import {
  saveUserImp,
  getAllUsersImp,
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
  getTeamByNameImp,
  getAllTeamsImp,
  saveTeamImp,
  deleteTeamImp,
} from '@/shared/data/firebase/firebaseV1';

import { Project, Unit, Inspection, Team } from '@/shared/interfaces/ProjectV1';
import {
  SubStateType,
  subStateMap,
} from '@/components/LeaseLifecycleBar/config';
import { LeaseLifecycle, NoticeSubState } from '../enums';

function isHavingInvalidUnitStatus(project: Project) {
  const { units } = project.buildings[0];

  let isHavingNull = false;
  let isHavingInvalid = false;

  units.forEach((unit) => {
    if (unit.currentState === null) {
      isHavingNull = true;
    }

    if (unit.currentSubState === null) {
      isHavingNull = true;
    }

    if (isHavingNull) {
      return;
    }

    if (
      !Object.values(subStateMap[unit.currentState]).includes(
        unit.currentSubState
      )
    ) {
      isHavingInvalid = true;
    }
  });

  return isHavingNull || isHavingInvalid;
}

function fillUnitStatusWithValid(project: Project) {
  const newUnits = project.buildings[0].units.map((unit) => {
    const newUnit = { ...unit };

    if (unit.currentState === null) {
      newUnit.currentState = LeaseLifecycle.NOTICE;
      newUnit.currentSubState = NoticeSubState.SendRenewalOffer;

      return newUnit;
    }

    if (
      unit.currentSubState === null ||
      !Object.values(subStateMap[unit.currentState]).includes(
        unit.currentSubState
      )
    ) {
      newUnit.currentSubState = Object.values(
        subStateMap[newUnit.currentState]
      )[0] as SubStateType;
    }

    return newUnit;
  });

  project.buildings[0].units = newUnits;

  return project;
}

export async function saveUser(userToSave: UserData): Promise<string | null> {
  return saveUserImp(userToSave);
}

export const saveProject = async (
  projectToSave: Project
): Promise<string | null> => {
  if (!isHavingInvalidUnitStatus(projectToSave)) {
    return saveProjectImp(projectToSave);
  }

  const newProject = fillUnitStatusWithValid(projectToSave);

  return saveProjectImp(newProject);
};

export const getUserDataById = async (
  userId: string
): Promise<UserData | null> => {
  return getUserDataByIdImp(userId);
};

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

export const getProjectById = async (
  projectId: string
): Promise<Project | null> => {
  const project = await getProjectByIdImp(projectId);

  if (!project) {
    return null;
  }

  if (!isHavingInvalidUnitStatus(project)) {
    return project;
  }

  const newProject = fillUnitStatusWithValid(project);

  const result = await saveProject(newProject);

  if (result) {
    return newProject;
  }

  return null;
};

export const getAllProjects = async (
  limits?: number
): Promise<Project[] | null> => {
  return getAllProjectsImp(limits);
};

export const deleteProject = async (projectId: string): Promise<boolean> => {
  return deleteProjectImp(projectId);
};

export const getUnitById = async (
  projectId: string,
  buildingId: number,
  unitId: string
): Promise<{
  buildingModelPath: string | null;
  projectName: string | null;
  unit: Unit;
} | null> => {
  const project = await getProjectById(projectId);

  if (!project) {
    return null;
  }

  const building = project.buildings.find((item) => item.id === buildingId);

  if (!building) {
    return null;
  }

  const unit = building.units.find((item) => item.id === unitId);

  if (!unit) {
    return null;
  }

  return {
    buildingModelPath: building.modelPath,
    projectName: project.name,
    unit,
  };
};

export const saveUnit = async (
  projectId: string,
  buildingId: number,
  unitToSave: Unit
): Promise<string | null> => {
  const project = await getProjectById(projectId);

  if (!project) {
    return null;
  }

  const building = project.buildings.find((item) => item.id === buildingId);

  if (!building) {
    return null;
  }

  const newProject = {
    ...project,
    buildings: project.buildings.map((buildingItem) => {
      if (buildingItem.id !== buildingId) {
        return building;
      }

      const unit = building.units.find((item) => item.id === unitToSave.id);

      if (unit) {
        return {
          ...building,
          units: building.units.map((unitItem) => {
            if (unitItem.id !== unitToSave.id) {
              return unitItem;
            }

            return unitToSave;
          }),
        };
      }

      return {
        ...building,
        units: [...building.units, unitToSave],
      };
    }),
  };

  const savedProjectId = await saveProject(newProject);

  if (!savedProjectId) {
    return null;
  }

  return unitToSave.id;
};

export const deleteUnitById = async (
  projectId: string,
  buildingId: number,
  unitId: string
): Promise<boolean> => {
  const project = await getProjectById(projectId);

  if (!project) {
    return false;
  }

  const building = project.buildings.find((item) => item.id === buildingId);

  if (!building) {
    return false;
  }

  const newProject = {
    ...project,
    buildings: project.buildings.map((buildingItem) => {
      if (buildingItem.id !== buildingId) {
        return building;
      }

      return {
        ...building,
        units: building.units.filter((unit) => unit.id !== unitId),
      };
    }),
  };

  const savedProjectId = await saveProject(newProject);

  if (!savedProjectId) {
    return false;
  }

  return true;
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
): Promise<Inspection | null> => {
  const inspections = await getInspectionsByUnitIdImp(projectId, unitId);

  if (inspections.length > 0) {
    return inspections[0];
  }

  return null;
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
