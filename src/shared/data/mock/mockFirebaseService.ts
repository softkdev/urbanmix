/**
 * Mock Firebase Service
 * This file provides mock implementations that match the Firebase API
 * but use in-memory storage instead
 */

import type {
  ActionItem,
  ActionItemPayload,
  Inspection,
  ActionItemCategory,
  Team,
} from '@/shared/interfaces/Project';
import type { InspectionStatus } from '@/shared/enums';
import type { MigrationVersion } from '@/shared/interfaces/Migration';
import { mockDataService, initializeMockData } from './mockDataService';

// Initialize on import
if (typeof window !== 'undefined') {
  initializeMockData();
}

// Re-export all functions from mockDataService
export const mockFirebaseService = {
  // Projects
  getProjectsImp: mockDataService.getProjects,
  getProjectByIdImp: mockDataService.getProjectById,
  saveProjectImp: mockDataService.saveProject,
  deleteProjectImp: mockDataService.deleteProject,

  // Units
  getUnitsByProjectIdImp: mockDataService.getUnitsByProjectId,
  getUnitsByBuildingIdImp: mockDataService.getUnitsByBuildingId,
  getUnitByIdImp: mockDataService.getUnitById,
  saveUnitImp: mockDataService.saveUnit,
  saveUnitsImp: mockDataService.saveUnits,
  deleteUnitImp: mockDataService.deleteUnit,
  deleteUnitsByProjectIdImp: async (projectId: string): Promise<boolean> => {
    const units = await mockDataService.getUnitsByProjectId(projectId);
    for (const unit of units) {
      await mockDataService.deleteUnit(projectId, unit.id);
    }
    return true;
  },
  updateUnitImp: async (
    projectId: string,
    unitId: string,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    updateData: Record<string, any>
  ): Promise<void> => {
    const unit = await mockDataService.getUnitById(projectId, unitId);
    if (unit) {
      const updatedUnit = { ...unit, ...updateData };
      await mockDataService.saveUnit(projectId, updatedUnit);
    }
  },

  // Action Items
  getActionsByProjectIdImp: mockDataService.getActionsByProjectId,
  getActionsByUnitIdImp: mockDataService.getActionsByUnitId,
  getActionsByBuildingIdImp: mockDataService.getActionsByBuildingId,
  getActionsImp: mockDataService.getActions,
  getActionItemImp: mockDataService.getActionItem,
  getActionItemsImp: mockDataService.getActions,
  getActionItemsByBuildingIdImp: mockDataService.getActionsByBuildingId,
  getActionItemsByUnitIdImp: mockDataService.getActionsByUnitId,
  saveActionItemImp: mockDataService.saveActionItem,
  deleteActionItemImp: mockDataService.deleteActionItem,

  // Inspections
  getInspectionsByUnitIdImp: mockDataService.getInspectionsByUnitId,
  getInspectionByIdImp: mockDataService.getInspectionById,
  saveInspectionImp: mockDataService.saveInspection,
  deleteInspectionImp: mockDataService.deleteInspection,
  createNewInspectionImp: mockDataService.saveInspection,
  saveInspectionsImp: async (
    projectId: string,
    unitId: string,
    inspections: Inspection[]
  ): Promise<boolean> => {
    for (const inspection of inspections) {
      await mockDataService.saveInspection(projectId, unitId, inspection);
    }
    return true;
  },
  deleteInspectionsByUnitIdImp: async (
    projectId: string,
    unitId: string
  ): Promise<boolean> => {
    const inspections = await mockDataService.getInspectionsByUnitId(
      projectId,
      unitId
    );
    for (const inspection of inspections) {
      await mockDataService.deleteInspection(projectId, unitId, inspection.id);
    }
    return true;
  },

  findInspectionsByStatusImp: async (
    projectId: string,
    unitId: string,
    status: InspectionStatus
  ): Promise<Inspection[]> => {
    const inspections = await mockDataService.getInspectionsByUnitId(
      projectId,
      unitId
    );
    return inspections.filter((i) => i.status === status);
  },

  // User data (mock)
  getUserDataByIdImp: async (userId: string): Promise<UserData | null> => {
    // Always return a mock user for demo (never null in mock mode)
    return {
      id: userId || 'demo-user-id',
      email: 'demo@urbanmix.com',
      fullName: 'Demo User',
      profileImageUrl: '',
      role: 'admin' as const,
      isDev: true,
      authProvider: 'email' as const,
    };
  },

  saveUserImp: async (user: UserData): Promise<string | null> => {
    return user.id;
  },

  getAllUsersImp: async (): Promise<UserData[] | null> => {
    return [
      {
        id: 'demo-user-id',
        email: 'demo@urbanmix.com',
        fullName: 'Demo User',
        profileImageUrl: '',
        role: 'admin' as const,
        isDev: true,
        authProvider: 'email' as const,
      },
    ];
  },

  // Teams (mock)
  getAllTeamsImp: async (): Promise<Team[] | null> => {
    return [];
  },

  getTeamByNameImp: async (_name: string): Promise<Team | null> => {
    return null;
  },

  saveTeamImp: async (team: Team): Promise<string | null> => {
    return team.name;
  },

  deleteTeamImp: async (_name: string): Promise<boolean> => {
    return true;
  },

  // Action Item Payloads (mock)
  getActionItemPayloadImp: async (
    _id: string
  ): Promise<ActionItemPayload | null> => {
    return null;
  },

  saveActionItemPayloadImp: async (
    payload: ActionItemPayload
  ): Promise<string | null> => {
    return payload.id;
  },

  // Migration (mock)
  getMigrationVersionImp: async (): Promise<MigrationVersion | null> => {
    return { id: 'migration', version: 1 };
  },

  saveMigrationVersionImp: async (
    version: MigrationVersion
  ): Promise<string | null> => {
    return version.id || 'migration';
  },

  // File uploads (mock - returns a placeholder URL)
  uploadGlbFileImp: async (
    _file: File,
    _projectId: string,
    _buildingId: string
  ): Promise<string | null> => {
    // Return the sample model URL for demo
    return 'https://firebasestorage.googleapis.com/v0/b/urbanmix-bruno-app.appspot.com/o/projects%2F004bb518-66fc-4a38-a102-6e82ff4e6a1b%2F1%2Fmodel%2F2023-12-27-09-47-78390930_green_house%20(1).glb?alt=media&token=20b30d34-72b4-4aba-891c-fffecbbdde56';
  },

  uploadUnitAttachmentImp: async (
    _file: File,
    filename: string,
    _projectId: string,
    _buildingId: string
  ): Promise<string | null> => {
    return `https://example.com/files/${filename}`;
  },

  // Find functions (mock)
  findConsiderNewInspectionActionImp: async (
    projectId: string,
    buildingId: number,
    unitId: string,
    updateDate: Date
  ): Promise<ActionItem[]> => {
    const actions = await mockDataService.getActionsByUnitId(
      projectId,
      buildingId,
      unitId
    );
    return actions.filter(
      (a) =>
        a.title === 'Consider a new inspection' && a.updateDate >= updateDate
    );
  },

  findActionItemsByUnitIdAndTitleImp: async (
    projectId: string,
    buildingId: number,
    unitId: string,
    title: string
  ): Promise<ActionItem[]> => {
    const actions = await mockDataService.getActionsByUnitId(
      projectId,
      buildingId,
      unitId
    );
    return actions.filter((a) => a.title === title);
  },

  findActionItemsByUnitIdAndCategoryImp: async (
    projectId: string,
    buildingId: number,
    unitId: string,
    category: ActionItemCategory
  ): Promise<ActionItem[]> => {
    const actions = await mockDataService.getActionsByUnitId(
      projectId,
      buildingId,
      unitId
    );
    return actions.filter((a) => a.category === category);
  },

  findCheckInOnInspectionProgressActionsImp: async (
    projectId: string,
    buildingId: number,
    unitId: string
  ): Promise<ActionItem[]> => {
    const actions = await mockDataService.getActionsByUnitId(
      projectId,
      buildingId,
      unitId
    );
    return actions.filter((a) => a.title === 'Check in on inspection progress');
  },

  // Messages (mock)
  sendMessageImp: async (params: {
    to: string;
    projectName: string;
    unitName: string;
    inspectorName: string;
    assignerName: string;
    scheduledDate: Date;
    address: string;
  }): Promise<void> => {
    // Mock implementation - just log
    console.log('Mock: Sending message', params);
  },
};
