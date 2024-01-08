import { v4 as uuidv4 } from 'uuid';
import { faker } from '@faker-js/faker';

import { Project, Building, Unit } from '@/shared/interfaces/Project';
import { LeaseLifecycle } from '@/shared/enums';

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
