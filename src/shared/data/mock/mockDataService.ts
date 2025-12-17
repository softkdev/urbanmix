import { Project, Unit, ActionItem, Inspection } from '@/shared/interfaces/Project';
import { mockDataStorage } from './mockData';

/**
 * Check if mock data mode is enabled
 */
export function isMockDataEnabled(): boolean {
  return import.meta.env.VITE_USE_MOCK_DATA === 'true';
}

/**
 * Initialize mock data storage
 */
export function initializeMockData(): void {
  if (isMockDataEnabled()) {
    mockDataStorage.initialize();
  }
}

/**
 * Mock Data Service - provides same API as Firebase service
 */
export const mockDataService = {
  // Projects
  getProjects: async (): Promise<Project[]> => {
    return mockDataStorage.getProjects();
  },

  getProjectById: async (projectId: string): Promise<Project | null> => {
    return mockDataStorage.getProjectById(projectId);
  },

  saveProject: async (project: Project): Promise<string | null> => {
    return mockDataStorage.saveProject(project);
  },

  deleteProject: async (projectId: string, _archive = false): Promise<boolean> => {
    return mockDataStorage.deleteProject(projectId);
  },

  // Units
  getUnitsByProjectId: async (projectId: string): Promise<Unit[]> => {
    return mockDataStorage.getUnitsByProjectId(projectId);
  },

  getUnitsByBuildingId: async (
    projectId: string,
    buildingId: number
  ): Promise<Unit[]> => {
    return mockDataStorage.getUnitsByBuildingId(projectId, buildingId);
  },

  getUnitById: async (projectId: string, unitId: string): Promise<Unit | null> => {
    return mockDataStorage.getUnitById(projectId, unitId);
  },

  saveUnit: async (projectId: string, unit: Unit): Promise<string | null> => {
    return mockDataStorage.saveUnit(projectId, unit);
  },

  saveUnits: async (projectId: string, units: Unit[]): Promise<boolean> => {
    units.forEach((unit) => {
      mockDataStorage.saveUnit(projectId, unit);
    });
    return true;
  },

  deleteUnit: async (projectId: string, unitId: string): Promise<boolean> => {
    return mockDataStorage.deleteUnit(projectId, unitId);
  },

  // Action Items
  getActionsByProjectId: async (projectId: string): Promise<ActionItem[]> => {
    return mockDataStorage.getActionItemsByProjectId(projectId);
  },

  getActionsByUnitId: async (
    projectId: string,
    buildingId: number,
    unitId: string
  ): Promise<ActionItem[]> => {
    return mockDataStorage.getActionItemsByUnitId(projectId, buildingId, unitId);
  },

  getActionsByBuildingId: async (
    projectId: string,
    buildingId: number
  ): Promise<ActionItem[]> => {
    return mockDataStorage.getActionItemsByBuildingId(projectId, buildingId);
  },

  getActions: async (): Promise<ActionItem[]> => {
    return mockDataStorage.getAllActionItems();
  },

  getActionItem: async (actionItemId: string): Promise<ActionItem | null> => {
    return mockDataStorage.getActionItemById(actionItemId);
  },

  saveActionItem: async (actionItem: ActionItem): Promise<string | null> => {
    return mockDataStorage.saveActionItem(actionItem);
  },

  deleteActionItem: async (actionItemId: string): Promise<boolean> => {
    return mockDataStorage.deleteActionItem(actionItemId);
  },

  // Inspections
  getInspectionsByUnitId: async (
    projectId: string,
    unitId: string
  ): Promise<Inspection[]> => {
    return mockDataStorage.getInspectionsByUnitId(projectId, unitId);
  },

  getInspectionById: async (
    projectId: string,
    unitId: string,
    inspectionId: string
  ): Promise<Inspection | null> => {
    return mockDataStorage.getInspectionById(projectId, unitId, inspectionId);
  },

  saveInspection: async (
    projectId: string,
    unitId: string,
    inspection: Inspection
  ): Promise<string | null> => {
    return mockDataStorage.saveInspection(projectId, unitId, inspection);
  },

  deleteInspection: async (
    projectId: string,
    unitId: string,
    inspectionId: string
  ): Promise<boolean> => {
    return mockDataStorage.deleteInspection(projectId, unitId, inspectionId);
  },
};

