import { Project, Unit, ActionItem, Inspection } from '@/shared/interfaces/Project';
import { seedMockData } from './seedMockData';

/**
 * In-memory storage for mock data
 */
class MockDataStorage {
  private projects: Project[] = [];
  private units: Map<string, Unit[]> = new Map();
  private actionItems: ActionItem[] = [];
  private inspections: Map<string, Inspection[]> = new Map();
  private initialized = false;

  /**
   * Initialize mock data
   */
  initialize(): void {
    if (this.initialized) {
      return;
    }

    const data = seedMockData();
    this.projects = data.projects;
    this.units = data.units;
    this.actionItems = data.actionItems;
    this.inspections = data.inspections;
    this.initialized = true;
  }

  /**
   * Reset and reinitialize data
   */
  reset(): void {
    this.initialized = false;
    this.projects = [];
    this.units.clear();
    this.actionItems = [];
    this.inspections.clear();
    this.initialize();
  }

  getProjects(): Project[] {
    return [...this.projects];
  }

  getProjectById(projectId: string): Project | null {
    return this.projects.find((p) => p.id === projectId) || null;
  }

  getUnitsByProjectId(projectId: string): Unit[] {
    return this.units.get(projectId) || [];
  }

  getUnitsByBuildingId(projectId: string, buildingId: number): Unit[] {
    const units = this.getUnitsByProjectId(projectId);
    return units.filter((u) => u.buildingId === buildingId);
  }

  getUnitById(projectId: string, unitId: string): Unit | null {
    const units = this.getUnitsByProjectId(projectId);
    return units.find((u) => u.id === unitId) || null;
  }

  getActionItemsByProjectId(projectId: string): ActionItem[] {
    return this.actionItems.filter((a) => a.projectId === projectId);
  }

  getActionItemsByUnitId(
    projectId: string,
    buildingId: number,
    unitId: string
  ): ActionItem[] {
    return this.actionItems.filter(
      (a) => a.projectId === projectId && a.buildingId === buildingId && a.unitId === unitId
    );
  }

  getActionItemsByBuildingId(projectId: string, buildingId: number): ActionItem[] {
    return this.actionItems.filter(
      (a) => a.projectId === projectId && a.buildingId === buildingId
    );
  }

  getAllActionItems(): ActionItem[] {
    return [...this.actionItems];
  }

  getActionItemById(actionItemId: string): ActionItem | null {
    return this.actionItems.find((a) => a.id === actionItemId) || null;
  }

  getInspectionsByUnitId(_projectId: string, unitId: string): Inspection[] {
    return this.inspections.get(unitId) || [];
  }

  getInspectionById(
    projectId: string,
    unitId: string,
    inspectionId: string
  ): Inspection | null {
    const inspections = this.getInspectionsByUnitId(projectId, unitId);
    return inspections.find((i) => i.id === inspectionId) || null;
  }

  // Save methods (for compatibility with Firebase API)
  saveProject(project: Project): string {
    const existingIndex = this.projects.findIndex((p) => p.id === project.id);
    if (existingIndex >= 0) {
      this.projects[existingIndex] = project;
    } else {
      this.projects.push(project);
    }
    return project.id;
  }

  saveUnit(projectId: string, unit: Unit): string {
    const units = this.getUnitsByProjectId(projectId);
    const existingIndex = units.findIndex((u) => u.id === unit.id);
    if (existingIndex >= 0) {
      units[existingIndex] = unit;
    } else {
      units.push(unit);
    }
    this.units.set(projectId, units);
    return unit.id;
  }

  saveActionItem(actionItem: ActionItem): string {
    const existingIndex = this.actionItems.findIndex((a) => a.id === actionItem.id);
    if (existingIndex >= 0) {
      this.actionItems[existingIndex] = actionItem;
    } else {
      this.actionItems.push(actionItem);
    }
    return actionItem.id;
  }

  saveInspection(projectId: string, unitId: string, inspection: Inspection): string {
    const inspections = this.getInspectionsByUnitId(projectId, unitId);
    const existingIndex = inspections.findIndex((i) => i.id === inspection.id);
    if (existingIndex >= 0) {
      inspections[existingIndex] = inspection;
    } else {
      inspections.push(inspection);
    }
    this.inspections.set(unitId, inspections);
    return inspection.id;
  }

  deleteProject(projectId: string): boolean {
    const index = this.projects.findIndex((p) => p.id === projectId);
    if (index >= 0) {
      this.projects.splice(index, 1);
      this.units.delete(projectId);
      // Remove related action items
      this.actionItems = this.actionItems.filter((a) => a.projectId !== projectId);
      return true;
    }
    return false;
  }

  deleteUnit(projectId: string, unitId: string): boolean {
    const units = this.getUnitsByProjectId(projectId);
    const index = units.findIndex((u) => u.id === unitId);
    if (index >= 0) {
      units.splice(index, 1);
      this.units.set(projectId, units);
      // Remove related action items and inspections
      this.actionItems = this.actionItems.filter((a) => a.unitId !== unitId);
      this.inspections.delete(unitId);
      return true;
    }
    return false;
  }

  deleteActionItem(actionItemId: string): boolean {
    const index = this.actionItems.findIndex((a) => a.id === actionItemId);
    if (index >= 0) {
      this.actionItems.splice(index, 1);
      return true;
    }
    return false;
  }

  deleteInspection(projectId: string, unitId: string, inspectionId: string): boolean {
    const inspections = this.getInspectionsByUnitId(projectId, unitId);
    const index = inspections.findIndex((i) => i.id === inspectionId);
    if (index >= 0) {
      inspections.splice(index, 1);
      this.inspections.set(unitId, inspections);
      return true;
    }
    return false;
  }
}

// Singleton instance
export const mockDataStorage = new MockDataStorage();

