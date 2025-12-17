import { v4 as uuidv4 } from 'uuid';
import { faker } from '@faker-js/faker';

import {
  Project,
  Building,
  Unit,
  ActionItem,
  Inspection,
  StateCompletionStatus,
} from '@/shared/interfaces/Project';
import {
  InspectSubState,
  LeaseLifecycle,
  LeaseSubState,
  NoticeSubState,
  TurnoverSubState,
  InspectionStatus,
} from '@/shared/enums';
import { SubStateType } from '@/components/LeaseLifecycleBar/config';
import { actionTitles } from '@/shared/constants';
import {
  SAMPLE_3D_MODEL_URL,
  getCameraConfigForBuildingType,
} from './sample3DModel';

const mockMeshIds = [
  'apt_8b',
  'apt_7b',
  'apt_6b',
  'apt_5b',
  'apt_4b',
  'apt_8a',
  'apt_7a',
  'apt_6a',
  'apt_5a',
  'apt_4a',
  'apt_10a',
  'apt_11a',
  'apt_9a',
  'apt_11b',
  'apt_10b',
  'apt_9b',
  'apt_4c',
  'apt_8c',
  'apt_7c',
  'apt_6c',
  'apt_5c',
  'apt_8d',
  'apt_7d',
  'apt_6d',
  'apt_5d',
  'apt_8e',
  'apt_7e',
  'apt_6e',
  'apt_5e',
  'apt_4e',
  'apt_8f',
  'apt_7f',
  'apt_6f',
  'apt_5f',
  'apt_4f',
  'apt_8g',
  'apt_7g',
  'apt_6g',
  'apt_5g',
  'apt_4g',
  'apt_11c',
  'apt_10c',
  'apt_9c',
  'apt_10d',
  'apt_9d',
  'apt_11_pha_1',
  'apt_11_pha_2',
];

function generateStateCompletionStatus(
  keys: string[]
): Record<string, StateCompletionStatus> {
  return Object.fromEntries(
    keys.map((key) => [
      key,
      {
        startedAt: faker.date.past(),
        updatedAt: faker.date.recent(),
        completedAt: Math.random() > 0.5 ? faker.date.recent() : null,
      } as StateCompletionStatus,
    ])
  );
}

function getRandomLeaseLifecycle(): LeaseLifecycle {
  const states = Object.values(LeaseLifecycle);
  return states[Math.floor(Math.random() * states.length)];
}

function getRandomSubState(lifecycle: LeaseLifecycle): SubStateType {
  const subStates = {
    [LeaseLifecycle.NOTICE]: Object.values(NoticeSubState),
    [LeaseLifecycle.INSPECT]: Object.values(InspectSubState),
    [LeaseLifecycle.TURNOVER]: Object.values(TurnoverSubState),
    [LeaseLifecycle.LEASE]: Object.values(LeaseSubState),
    [LeaseLifecycle.DONE]: ['Occupied'],
  };

  const available = subStates[lifecycle];
  return available[
    Math.floor(Math.random() * available.length)
  ] as SubStateType;
}

export function generateMockUnit(
  unitId: string,
  meshId: string | null,
  projectId: string,
  buildingId: number,
  index: number
): Unit {
  const currentState = getRandomLeaseLifecycle();
  const currentSubState = getRandomSubState(currentState);
  const numBedrooms = Math.floor(Math.random() * 4); // 0-3 bedrooms
  const numBathrooms = Math.max(1, numBedrooms); // At least 1 bathroom
  const sqft = 600 + numBedrooms * 200 + Math.floor(Math.random() * 300); // 600-1700 sqft
  const isAffordable = Math.random() > 0.7; // 30% affordable
  const marketRent = isAffordable
    ? null
    : Math.floor(1500 + numBedrooms * 500 + Math.random() * 1000);
  const actualRent = marketRent
    ? marketRent - Math.floor(Math.random() * 200)
    : null;

  // Generate dates based on state
  const leaseStartDate =
    currentState === LeaseLifecycle.LEASE ||
    currentState === LeaseLifecycle.DONE
      ? faker.date.past()
      : null;
  const leaseEndDate =
    currentState === LeaseLifecycle.NOTICE && leaseStartDate
      ? faker.date.future()
      : null;

  return {
    id: unitId,
    projectId,
    buildingId,
    name: `Unit ${index + 1}`,
    line: `Line ${String.fromCharCode(65 + (index % 26))}`,
    type: `${numBedrooms}BR`,
    floor: Math.floor(index / 8) + 1,
    floorPlanPath: null,
    coverImagePath: null,
    modelPath: null,
    '3dScanPath': null,
    updatedAt: faker.date.recent(),
    currentState,
    currentSubState,
    meshId,
    numBathrooms,
    numBedrooms,
    sqft,
    affordable: isAffordable,
    marketRent,
    actualRent,
    contractSignedDate:
      currentState === LeaseLifecycle.LEASE ||
      currentState === LeaseLifecycle.DONE
        ? faker.date.past()
        : null,
    leaseStartDate,
    scheduledMoveInDate:
      currentState === LeaseLifecycle.LEASE ? faker.date.future() : null,
    actualMoveInDate:
      currentState === LeaseLifecycle.DONE ? faker.date.past() : null,
    residentDeposit: actualRent ? Math.floor(actualRent * 0.5) : null,
    recurringCharges: actualRent ? Math.floor(actualRent * 0.1) : null,
    leaseEndDate,
    scheduledMoveOutDate: leaseEndDate
      ? new Date(leaseEndDate.getTime() + 86400000)
      : null,
    actualMoveOutDate: null,
    renewalNotices: [],
    renewalAccepted: null,
    turnoverGCId: null,
    turnoverSignOffDate: null,
    scheduledTurnoverStartDate: null,
    actualTurnoverStartDate: null,
    scheduledTurnoverCompletionDate: null,
    actualTurnoverCompletionDate: null,
    turnoverCost: null,
    turnoverPaymentDate: null,
    leasePublishDate: null,
    leaseOfficeId: 'leaseOfficeId',
    shows: [],
    lastInspectionId: 0,
    files: null,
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
          startedAt:
            currentState === LeaseLifecycle.DONE ? faker.date.past() : null,
          updatedAt: faker.date.recent(),
          completedAt: null,
        },
      },
    },
  };
}

function generateMockBuilding(
  projectId: string,
  buildingId: number,
  buildingType: 'Residential' | 'Commercial' | 'Industrial' = 'Residential'
): Building {
  const numUnits = 20 + Math.floor(Math.random() * 30); // 20-50 units
  const units: Unit[] = [];
  const usedMeshIds = [...mockMeshIds].slice(
    0,
    Math.min(numUnits, mockMeshIds.length)
  );

  for (let i = 0; i < numUnits; i += 1) {
    const meshId = i < usedMeshIds.length ? usedMeshIds[i] : null;
    units.push(generateMockUnit(uuidv4(), meshId, projectId, buildingId, i));
  }

  // Calculate unit summary
  const unitCnt: Record<LeaseLifecycle, Record<string, number>> = {
    [LeaseLifecycle.NOTICE]: {},
    [LeaseLifecycle.INSPECT]: {},
    [LeaseLifecycle.TURNOVER]: {},
    [LeaseLifecycle.LEASE]: {},
    [LeaseLifecycle.DONE]: {},
  };

  let sumOfAffordableRent = 0;
  let sumOfAffordableSQFT = 0;
  let affordableUnits = 0;
  let sumOfMarketRent = 0;
  let sumOfMarketSQFT = 0;
  let marketUnits = 0;

  units.forEach((unit) => {
    const state = Array.isArray(unit.currentState)
      ? unit.currentState[unit.currentState.length - 1]
      : unit.currentState;
    const typeKey = `${unit.numBedrooms}BR`;

    if (!unitCnt[state][typeKey]) {
      unitCnt[state][typeKey] = 0;
    }
    unitCnt[state][typeKey] += 1;

    if (unit.affordable && unit.actualRent) {
      sumOfAffordableRent += unit.actualRent;
      sumOfAffordableSQFT += unit.sqft;
      affordableUnits += 1;
    } else if (!unit.affordable && unit.actualRent) {
      sumOfMarketRent += unit.actualRent;
      sumOfMarketSQFT += unit.sqft;
      marketUnits += 1;
    }
  });

  const summariesByType: Record<
    string,
    { units: number; avgMarketPrice: number; avgAffordablePrice: number }
  > = {};

  units.forEach((unit) => {
    const typeKey = `${unit.numBedrooms}BR`;
    if (!summariesByType[typeKey]) {
      summariesByType[typeKey] = {
        units: 0,
        avgMarketPrice: 0,
        avgAffordablePrice: 0,
      };
    }
    summariesByType[typeKey].units += 1;
    if (unit.marketRent) {
      summariesByType[typeKey].avgMarketPrice += unit.marketRent;
    }
    if (unit.affordable && unit.actualRent) {
      summariesByType[typeKey].avgAffordablePrice += unit.actualRent;
    }
  });

  Object.keys(summariesByType).forEach((key) => {
    const summary = summariesByType[key];
    if (summary.units > 0) {
      summary.avgMarketPrice /= summary.units;
      summary.avgAffordablePrice /= summary.units;
    }
  });

  return {
    id: buildingId,
    name: `${buildingType} Building ${buildingId}`,
    type: buildingType,
    yearBuilt: 2000 + Math.floor(Math.random() * 24), // 2000-2024
    coverImagePath: null,
    modelPath: SAMPLE_3D_MODEL_URL,
    '3dData': {
      cameraConf: getCameraConfigForBuildingType(buildingType),
    },
    unitSummary: {
      unitCnt,
      affordableRent: {
        sumOfAffordableRent,
        sumOfSQFT: sumOfAffordableSQFT,
        units: affordableUnits,
      },
      marketRent: {
        sumOfMarketRent,
        sumOfSQFT: sumOfMarketSQFT,
        units: marketUnits,
      },
      summariesByType,
    },
    floors: Math.ceil(numUnits / 8),
  };
}

export function generateMockProject(projectIndex: number): Project {
  const projectId = uuidv4();
  const buildingType =
    projectIndex % 3 === 0
      ? 'Residential'
      : projectIndex % 3 === 1
        ? 'Commercial'
        : 'Industrial';
  const numBuildings = 1 + Math.floor(Math.random() * 2); // 1-2 buildings

  const buildings: Building[] = [];
  for (let i = 0; i < numBuildings; i += 1) {
    buildings.push(generateMockBuilding(projectId, i + 1, buildingType));
  }

  return {
    id: projectId,
    name: `${buildingType} Complex ${projectIndex + 1}`,
    clientName: faker.company.name(),
    address: faker.location.streetAddress({ useFullAddress: true }),
    coverImagePath: null,
    buildings,
  };
}

export function generateMockActionItem(
  projectId: string,
  buildingId: number,
  unitId: string,
  category: ActionItem['category'] = 'general'
): ActionItem {
  const now = new Date();
  const titles = Object.values(actionTitles);
  const title = titles[Math.floor(Math.random() * titles.length)];

  return {
    id: uuidv4(),
    projectId,
    buildingId,
    unitId,
    title,
    description: faker.lorem.sentence(),
    severtity: Math.random() > 0.7 ? 'urgent' : 'regular',
    dueDate: faker.date.future(),
    startDate: faker.date.past(),
    updateDate: now,
    createDate: faker.date.past(),
    reminderFrequency: 7,
    status:
      Math.random() > 0.5 ? 'active' : Math.random() > 0.7 ? 'done' : 'future',
    category,
  };
}

export function generateMockInspection(
  _projectId: string,
  unitId: string,
  buildingId: number
): Inspection {
  const now = new Date();
  const statuses = Object.values(InspectionStatus);
  const status = statuses[
    Math.floor(Math.random() * statuses.length)
  ] as InspectionStatus;

  return {
    id: uuidv4(),
    unitId,
    buildingId,
    scheduledDate:
      status !== InspectionStatus.Draft ? faker.date.future() : null,
    updateDate: now,
    createDate: faker.date.past(),
    actualDate:
      status === InspectionStatus.Approved ? faker.date.recent() : null,
    inspectorId: faker.string.uuid(),
    inspectorName: faker.person.fullName(),
    status,
    conditionReport: [],
    notes: faker.lorem.paragraph(),
  };
}

/**
 * Generate complete mock data for demo
 */
export function seedMockData(): {
  projects: Project[];
  units: Map<string, Unit[]>; // projectId -> units[]
  actionItems: ActionItem[];
  inspections: Map<string, Inspection[]>; // unitId -> inspections[]
} {
  const projects: Project[] = [];
  const unitsMap = new Map<string, Unit[]>();
  const actionItems: ActionItem[] = [];
  const inspectionsMap = new Map<string, Inspection[]>();

  // Generate 3-5 projects
  const numProjects = 3 + Math.floor(Math.random() * 3); // 3-5 projects
  for (let i = 0; i < numProjects; i += 1) {
    const project = generateMockProject(i);
    projects.push(project);

    // Collect units from all buildings
    const projectUnits: Unit[] = [];
    project.buildings.forEach((building) => {
      // Generate units for this building
      const buildingUnits: Unit[] = [];
      const numUnits = 20 + Math.floor(Math.random() * 30);
      const usedMeshIds = [...mockMeshIds].slice(
        0,
        Math.min(numUnits, mockMeshIds.length)
      );

      for (let j = 0; j < numUnits; j += 1) {
        const meshId = j < usedMeshIds.length ? usedMeshIds[j] : null;
        const unit = generateMockUnit(
          uuidv4(),
          meshId,
          project.id,
          building.id,
          j
        );
        buildingUnits.push(unit);
        projectUnits.push(unit);

        // Generate action items for some units
        if (Math.random() > 0.6) {
          const categories: ActionItem['category'][] = [
            'inspect',
            'makeReady',
            'lease',
            'general',
          ];
          const category =
            categories[Math.floor(Math.random() * categories.length)];
          actionItems.push(
            generateMockActionItem(project.id, building.id, unit.id, category)
          );
        }

        // Generate inspections for some units
        if (Math.random() > 0.7) {
          const inspections = inspectionsMap.get(unit.id) || [];
          inspections.push(
            generateMockInspection(project.id, unit.id, building.id)
          );
          inspectionsMap.set(unit.id, inspections);
        }
      }
    });

    unitsMap.set(project.id, projectUnits);
  }

  return {
    projects,
    units: unitsMap,
    actionItems,
    inspections: inspectionsMap,
  };
}
