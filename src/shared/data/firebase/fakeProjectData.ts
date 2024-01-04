import { v4 as uuidv4 } from 'uuid';
import { faker } from '@faker-js/faker';

import {
  Project,
  Building,
  Unit,
  UnitHistory,
} from '@/shared/interfaces/Project';
import { LeaseLifecycle } from '@/shared/enums';

function getFakeUnitHistory(): UnitHistory {
  return {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call
    id: uuidv4(),
    created_at: new Date(),
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call
    unitId: uuidv4(),
    affordable: false,
    leaseStartDate: new Date(),
    leaseEndDate: new Date(),
    moveInDate: new Date(),
    marketRent: 100,
    actualRent: 100,
    residentDeposit: 100,
    recurringCharges: 100,
    status: [
      LeaseLifecycle.NOTICE,
      LeaseLifecycle.INSPECT,
      LeaseLifecycle.TURNOVER,
      LeaseLifecycle.LEASE,
      LeaseLifecycle.DONE,
    ][Math.floor(Math.random() * 5)],
    subStatus: 'substatus',
  };
}

function generateFakeUnitsHistory(count: number): UnitHistory[] {
  const fakeData: UnitHistory[] = [];

  for (let i = 0; i < count; i += 1) {
    fakeData.push(getFakeUnitHistory());
  }

  return fakeData;
}

export const fakeUnitsHistory = generateFakeUnitsHistory(10);

function getFakeUnit(): Unit {
  return {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call
    id: uuidv4(),
    line: 'Unit Line',
    floor: Math.ceil(Math.random() * 20),
    numBathrooms: 1,
    numBedrooms: 1,
    sqft: 1,
    floorPlanPath: null,
    coverImagePath: null,
    modelPath: null,
    status: [
      LeaseLifecycle.NOTICE,
      LeaseLifecycle.INSPECT,
      LeaseLifecycle.TURNOVER,
      LeaseLifecycle.LEASE,
      LeaseLifecycle.DONE,
    ][Math.floor(Math.random() * 5)],
    meshName: 'Mesh name',
    type: ['A', 'B', 'C', 'D', 'E', 'F'][Math.floor(Math.random() * 6)],
  };
}

function generateFakeUnits(count: number): Unit[] {
  const FakeData: Unit[] = [];

  for (let i = 0; i < count; i += 1) {
    FakeData.push(getFakeUnit());
  }

  return FakeData;
}

function getFakeBuilding(): Building {
  return {
    id: 1,
    name: faker.commerce.productName(),
    type: 'Residential',
    yearBuilt: faker.date.anytime({ refDate: 'Date' }).getFullYear(),
    coverImagePath: null,
    modelPath: null,
    cameraConf: null,
    units: generateFakeUnits(20),
  };
}

function getFakeProject(): Project {
  return {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call
    id: uuidv4(),
    name: faker.commerce.productName(),
    address: faker.location.streetAddress(),
    coverImagePath: null,
    buildings: [getFakeBuilding()],
  };
}

export function generateFakeProjects(count: number): Project[] {
  const FakeData: Project[] = [];

  for (let i = 0; i < count; i += 1) {
    FakeData.push(getFakeProject());
  }

  return FakeData;
}

export const fakeProjects = generateFakeProjects(10);
