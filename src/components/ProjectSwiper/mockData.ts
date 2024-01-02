/* eslint-disable max-classes-per-file */
import { faker } from '@faker-js/faker';
import { LeaseLifecycle } from '@/shared/enums';

export enum UnitType {
  A = 'A',
  B = 'B',
  C = 'C',
  D = 'D',
  E = 'E',
  F = 'F',
}

export interface Unit {
  id: string;
  line: string;
  floor: number;
  numBedrooms: number;
  numBathrooms: number;
  sqft: number;
  floorPlanPath: string | null;
  coverImagePath: string | null;
  modelPath: string | null;
  status: LeaseLifecycle;
  type: UnitType;
}

export interface Building {
  id: string;
  name: string;
  type: 'Residential' | 'Commercial' | 'Industrial';
  yearBuilt: number;
  coverImagePath: string | null;
  modelPath: string | null;
  units: Unit[];
  floors: number;
}

export interface Project {
  id: string;
  name: string;
  address: string;
  coverImagePath: string | null;
  buildings: Building[];
}

class MockUnit implements Unit {
  id: string;

  line: string;

  floor: number;

  numBedrooms: number;

  numBathrooms: number;

  sqft: number;

  floorPlanPath: string | null;

  coverImagePath: string | null;

  modelPath: string | null;

  status: LeaseLifecycle;

  type: UnitType;

  constructor() {
    this.id =
      faker.string.alpha({ casing: 'upper' }) +
      faker.string.numeric({ length: 2 });
    this.line = 'Unit Line';
    this.floor = +faker.string.numeric({ length: { min: 5, max: 100 } });
    this.numBathrooms = Math.floor(Math.random() * 10);
    this.numBedrooms = Math.floor(Math.random() * 10);
    this.sqft = Math.floor(Math.random() * 3000);
    this.floorPlanPath = null;
    this.coverImagePath = null;
    this.modelPath = null;
    this.status = [
      LeaseLifecycle.NOTICE,
      LeaseLifecycle.INSPECT,
      LeaseLifecycle.TURNOVER,
      LeaseLifecycle.LEASE,
      LeaseLifecycle.DONE,
    ][Math.floor(Math.random() * 5)];
    this.type = [
      UnitType.A,
      UnitType.B,
      UnitType.C,
      UnitType.D,
      UnitType.E,
      UnitType.F,
    ][Math.floor(Math.random() * 6)];
  }
}

function generateMockUnits(count: number): Unit[] {
  const mockData: Unit[] = [];

  for (let i = 0; i < count; i += 1) {
    mockData.push(new MockUnit());
  }

  return mockData;
}

class MockBuilding implements Building {
  id: string;

  name: string;

  type: 'Residential' | 'Commercial' | 'Industrial';

  yearBuilt: number;

  coverImagePath: string | null;

  modelPath: string | null;

  units: Unit[];

  floors: number;

  constructor() {
    this.id = faker.string.uuid();
    this.name = faker.commerce.productName();
    this.type = 'Residential';
    this.yearBuilt = faker.date.anytime({ refDate: 'Date' }).getFullYear();
    this.coverImagePath = null;
    this.modelPath = null;
    this.units = generateMockUnits(100);
    this.floors = 100;
  }
}

class MockProject implements Project {
  id: string;

  name: string;

  address: string;

  coverImagePath: string | null;

  buildings: Building[];

  constructor() {
    this.id = faker.string.uuid();
    this.name = faker.commerce.productName();
    this.address = faker.location.streetAddress();
    this.coverImagePath = null;
    this.buildings = [new MockBuilding()];
  }
}

export function generateMockProjects(count: number): Project[] {
  const mockData: Project[] = [];

  for (let i = 0; i < count; i += 1) {
    mockData.push(new MockProject());
  }

  return mockData;
}
