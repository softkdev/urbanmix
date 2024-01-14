import { v4 as uuidv4 } from 'uuid';
import { faker } from '@faker-js/faker';

import {
  Project,
  Building,
  Unit,
  Inspection,
  ConditionReportItem,
  StateCompletionStatus,
} from '@/shared/interfaces/Project';
import {
  InspectSubState,
  LeaseLifecycle,
  LeaseSubState,
  NoticeSubState,
  TurnoverSubState,
} from '@/shared/enums';

function generateStateCompletionStatus(keys: string[]) {
  return Object.fromEntries(
    keys.map((key) => [
      key,
      {
        startedAt: new Date(),
        updatedAt: new Date(),
        completedAt: new Date(),
      } as StateCompletionStatus,
    ])
  );
}

function getFakeConditionReportItem(): ConditionReportItem {
  return {
    name: faker.animal.cat(),
    category: faker.animal.dog(),
    condition: Math.random() > 0.5,
    quality: 2,
    notes: 'notes',
    images: [],
  };
}

export function generateFakeConditionReportItems(
  count: number
): ConditionReportItem[] {
  const FakeData: ConditionReportItem[] = [];

  for (let i = 0; i < count; i += 1) {
    FakeData.push(getFakeConditionReportItem());
  }

  return FakeData;
}

function getFakeInspection(unitId: string, buildingId: number): Inspection {
  return {
    id: uuidv4(),
    unitId,
    buildingId,
    scheduledDate: faker.date.anytime(),
    actualDate: new Date(),
    inspectorId: 'inspectorId',
    conditionReport: generateFakeConditionReportItems(5),
  };
}

export function generateFakeInspections(
  unitId: string,
  buildingId: number,
  count: number
): Inspection[] {
  const FakeData: Inspection[] = [];

  for (let i = 0; i < count; i += 1) {
    FakeData.push(getFakeInspection(unitId, buildingId));
  }

  return FakeData;
}

export function getFakeUnit(unitId: string, buildingId: number): Unit {
  const states = Object.values(LeaseLifecycle);
  const subStates = [
    Object.values(NoticeSubState),
    Object.values(InspectSubState),
    Object.values(TurnoverSubState),
    Object.values(LeaseSubState),
    ['Occupied'],
  ];

  const currentStateIndex = Math.floor(Math.random() * states.length);
  const currentSubStateIndex = Math.floor(
    Math.random() * subStates[currentStateIndex].length
  );

  return {
    id: unitId,
    name: null,
    line: 'Unit Line',
    floor: Math.ceil(Math.random() * 20),
    floorPlanPath: null,
    coverImagePath: null,
    modelPath: null,
    updatedAt: faker.date.anytime(),
    currentState: states[currentStateIndex],
    currentSubState: subStates[currentStateIndex][currentSubStateIndex] as
      | NoticeSubState
      | InspectSubState
      | TurnoverSubState
      | LeaseLifecycle
      | 'Occupied',
    meshId: 'mesh Id',
    numBathrooms: Math.floor(Math.random() * 5),
    numBedrooms: Math.floor(Math.random() * 3),
    sqft: Math.floor(Math.random() * 5000),
    affordable: Math.random() > 0.5,
    marketRent: Math.floor(Math.random() * 3200),

    contractSignedDate: faker.date.anytime(),
    leaseStartDate: faker.date.anytime(),
    scheduledMoveInDate: faker.date.anytime(),
    actualMoveInDate: faker.date.anytime(),

    actualRent: Math.floor(Math.random() * 3200),
    residentDeposit: Math.floor(Math.random() * 3200),
    recurringCharges: Math.floor(Math.random() * 3200),

    leaseEndDate: faker.date.anytime(),
    scheduledMoveOutDate: faker.date.anytime(),
    actualMoveOutDate: faker.date.anytime(),

    renewalNotices: [],
    renewalAccepted: Math.random() > 0.5,

    inspections: generateFakeInspections(unitId, buildingId, 5),

    turnoverGCId: 'turnoverGCId',
    turnoverSignOffDate: faker.date.anytime(),
    scheduledTurnoverStartDate: faker.date.anytime(),
    actualTurnoverStartDate: faker.date.anytime(),
    scheduledTurnoverCompletionDate: faker.date.anytime(),
    actualTurnoverCompletionDate: faker.date.anytime(),
    turnoverCost: Math.floor(Math.random() * 3200),
    turnoverPaymentDate: faker.date.anytime(),

    leasePublishDate: faker.date.anytime(),
    leaseOfficeId: 'leaseOfficeId',
    shows: [],

    allStates: {
      [LeaseLifecycle.NOTICE]: generateStateCompletionStatus(
        Object.values(NoticeSubState)
      ) as Record<NoticeSubState, StateCompletionStatus>,
      [LeaseLifecycle.INSPECT]: generateStateCompletionStatus(
        Object.values(InspectSubState)
      ) as Record<InspectSubState, StateCompletionStatus>,
      [LeaseLifecycle.TURNOVER]: generateStateCompletionStatus(
        Object.values(TurnoverSubState)
      ) as Record<TurnoverSubState, StateCompletionStatus>,
      [LeaseLifecycle.LEASE]: generateStateCompletionStatus(
        Object.values(LeaseSubState)
      ) as Record<LeaseSubState, StateCompletionStatus>,
      [LeaseLifecycle.DONE]: {
        Occupied: {
          startedAt: new Date(),
          updatedAt: new Date(),
          completedAt: new Date(),
        },
      },
    },
  };
}

function generateFakeUnits(buildingId: number, count: number): Unit[] {
  const FakeData: Unit[] = [];

  for (let i = 0; i < count; i += 1) {
    FakeData.push(getFakeUnit(`unitId_${i}`, buildingId));
  }

  return FakeData;
}

function getFakeBuilding(): Building {
  // const modelPath =
  //   'https://firebasestorage.googleapis.com/v0/b/urbanmix-dev.appspot.com/o/projects%2F5bf16a9b-c56c-4f1b-84e2-c62ea03dcb85%2F1%2Fmodel%2F2023-12-30-19-59-42363607_green_house.glb?alt=media&token=a53ee26f-0d33-405e-b493-40c86fd4d183';
  const modelPath =
    'https://firebasestorage.googleapis.com/v0/b/urbanmix-bruno-app.appspot.com/o/projects%2F004bb518-66fc-4a38-a102-6e82ff4e6a1b%2F1%2Fmodel%2F2023-12-27-09-47-78390930_green_house%20(1).glb?alt=media&token=20b30d34-72b4-4aba-891c-fffecbbdde56';

  return {
    id: 1,
    name: faker.commerce.productName(),
    type: 'Residential',
    yearBuilt: faker.date.anytime({ refDate: 'Date' }).getFullYear(),
    coverImagePath: null,
    modelPath,
    '3dData': {
      cameraConf: {
        target: [0, 0, 0],
        distance: 0,
        polarAngle: 0,
      },
    },
    units: generateFakeUnits(1, 20),
  };
}

function getFakeProject(): Project {
  return {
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
