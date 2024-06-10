import { v4 as uuidv4 } from 'uuid';

import { LeaseLifecycle } from '@/shared/enums';

import { getInspectionsByUnitIdImp } from '@/shared/data/firebase/firebaseV1';
import {
  deleteProject,
  getAllProjects,
  deleteInspectionsByUnitId,
} from '@/shared/data/data_connectorV1';
import {
  getProjects as getProjectsV2,
  getUnitsByProjectId as getUnitsByProjectIdV2,
  saveInspections as saveInspectionsV2,
  saveProject as saveProjectV2,
  saveUnits as saveUnitsV2,
  saveMigrationVersion,
  getActionItems,
} from '@/shared/data/data_connector';

import { Building, Unit } from '@/shared/interfaces/ProjectV1';
import {
  ActionItem,
  ActionItemCategory,
  Project as ProjectV2,
  Unit as UnitV2,
} from '@/shared/interfaces/Project';
import { actionTitles } from '@/shared/constants';

export const getUnitCntByTypes = (
  units: UnitV2[],
  filter: LeaseLifecycle
): Record<string, number> => {
  const types: Record<string, number> = {};
  units
    .filter((unit) => unit.currentState === filter)
    .forEach((unit) => {
      if (types[unit.type || 'A']) {
        types[unit.type || 'A'] += 1;
      } else {
        types[unit.type || 'A'] = 1;
      }
    });

  return types;
};

export const syncUnitStateWithActionItems = async () => {
  const projects = await getProjectsV2();
  const allActionItems = await getActionItems();

  const actionItemsMap: Record<string, Record<string, ActionItem[]>> = {};

  const categories: ActionItemCategory[] = ['inspect', 'makeReady', 'lease'];
  const leaseStatusByCategories = {
    inspect: LeaseLifecycle.INSPECT,
    makeReady: LeaseLifecycle.TURNOVER,
    lease: LeaseLifecycle.LEASE,
  };

  allActionItems.forEach((actionItem) => {
    if (
      actionItem.title === actionTitles.considerNewInspeciton ||
      !categories.includes(actionItem.category) ||
      actionItem.status !== 'active'
    ) {
      return;
    }

    if (actionItemsMap[actionItem.projectId] === undefined) {
      actionItemsMap[actionItem.projectId] = {
        [actionItem.unitId]: [actionItem],
      };
    } else if (
      actionItemsMap[actionItem.projectId][actionItem.unitId] === undefined
    ) {
      actionItemsMap[actionItem.projectId][actionItem.unitId] = [actionItem];
    } else {
      actionItemsMap[actionItem.projectId][actionItem.unitId].push(actionItem);
    }
  });

  for (let i = 0; i < projects.length; i += 1) {
    const project = projects[i];
    // eslint-disable-next-line no-await-in-loop
    const units = await getUnitsByProjectIdV2(project.id);

    const newUnits = units.map((unit) => {
      const actionItems =
        actionItemsMap[project.id] && actionItemsMap[project.id][unit.id]
          ? actionItemsMap[project.id][unit.id]
          : [];

      let currentState: LeaseLifecycle[] = Array.isArray(unit.currentState)
        ? unit.currentState
        : [(unit.currentState as LeaseLifecycle) || LeaseLifecycle.NOTICE];

      actionItems.forEach((actionItem) => {
        currentState = [
          ...currentState.filter(
            (state) =>
              state !==
              leaseStatusByCategories[
                actionItem.category as keyof typeof leaseStatusByCategories
              ]
          ),
          leaseStatusByCategories[
            actionItem.category as keyof typeof leaseStatusByCategories
          ],
        ];
      });

      return {
        ...unit,
        currentState,
      };
    });

    console.log('=====>', project.id);
    saveUnitsV2(project.id, newUnits);
  }
};

export const initializeUnitSummaries = async () => {
  const projects = await getProjectsV2();

  for (let i = 0; i < projects.length; i += 1) {
    const project = projects[i];
    // eslint-disable-next-line no-await-in-loop
    const units = await getUnitsByProjectIdV2(project.id);

    const affordableUnits = units.filter((unit) => unit.affordable);
    const marketUnits = units.filter((unit) => !unit.affordable);

    const summariesByType: Record<
      string,
      { units: number; avgMarketPrice: number; avgAffordablePrice: number }
    > = {};

    units.forEach((unit) => {
      const summary = summariesByType[unit.type];

      if (summary) {
        summariesByType[unit.type].units = summary.units
          ? summary.units + 1
          : 0;

        if (unit.affordable) {
          summariesByType[unit.type].avgAffordablePrice =
            summary.avgAffordablePrice
              ? summary.avgAffordablePrice + (unit.actualRent || 0)
              : 0;
        } else {
          summariesByType[unit.type].avgMarketPrice = summary.avgMarketPrice
            ? summary.avgMarketPrice + (unit.marketRent || 0)
            : 0;
        }
      } else {
        summariesByType[unit.type] = {
          units: 1,
          avgMarketPrice: !unit.affordable ? unit.marketRent || 0 : 0,
          avgAffordablePrice: unit.affordable ? unit.actualRent || 0 : 0,
        };
      }
    });

    const newProject: ProjectV2 = {
      ...project,
      buildings: [
        {
          ...project.buildings[0],

          unitSummary: {
            summariesByType,
            unitCnt: {
              [LeaseLifecycle.NOTICE]: getUnitCntByTypes(
                units,
                LeaseLifecycle.NOTICE
              ),
              [LeaseLifecycle.INSPECT]: getUnitCntByTypes(
                units,
                LeaseLifecycle.INSPECT
              ),
              [LeaseLifecycle.LEASE]: getUnitCntByTypes(
                units,
                LeaseLifecycle.LEASE
              ),
              [LeaseLifecycle.TURNOVER]: getUnitCntByTypes(
                units,
                LeaseLifecycle.TURNOVER
              ),
              [LeaseLifecycle.DONE]: getUnitCntByTypes(
                units,
                LeaseLifecycle.DONE
              ),
            },
            affordableRent: {
              units: affordableUnits.length,
              sumOfAffordableRent: affordableUnits.reduce(
                (acc, unit) => acc + (unit.actualRent || 0),
                0
              ),
              sumOfSQFT: affordableUnits.reduce(
                (acc, unit) => acc + (unit.sqft || 0),
                0
              ),
            },
            marketRent: {
              units: marketUnits.length,
              sumOfMarketRent: marketUnits.reduce(
                (acc, unit) => acc + (unit.actualRent || 0),
                0
              ),
              sumOfSQFT: marketUnits.reduce(
                (acc, unit) => acc + (unit.sqft || 0),
                0
              ),
            },
          },
        },
      ],
    };

    // eslint-disable-next-line no-await-in-loop
    await saveProjectV2(newProject);
  }
};

// This is a temporary feature and will be removed after successful migration of v1 to v2.
export const migrateDBToV2 = async () => {
  const projects = await getAllProjects();

  if (projects === null) {
    return;
  }

  console.log('start: migration');

  for (let i = 0; i < projects?.length; i += 1) {
    const project = projects[i];

    const newProjectId = uuidv4();

    const tmpUnits: UnitV2[] = project.buildings[0].units.map((unit) => ({
      ...unit,
      '3dScanPath': null,
      projectId: newProjectId,
      buildingId: project.buildings[0].id,
      affordable:
        // eslint-disable-next-line no-unneeded-ternary
        unit.affordable === true ||
        (unit.affordable as unknown as string) === 'Affordable'
          ? true
          : false,
      inspections: undefined,
      lastInspectionId: 0,
      files: [],
    }));

    const tmpbuilding: Omit<Building, 'units'> & {
      units?: Unit[];
    } = project.buildings[0];

    delete tmpbuilding.units;

    const newProject: ProjectV2 = {
      ...project,
      id: newProjectId,
      buildings: [
        {
          ...tmpbuilding,
          unitSummary: {
            unitCnt: {
              [LeaseLifecycle.NOTICE]: {},
              [LeaseLifecycle.INSPECT]: {},
              [LeaseLifecycle.LEASE]: {},
              [LeaseLifecycle.TURNOVER]: {},
              [LeaseLifecycle.DONE]: {},
            },
            affordableRent: {
              units: 0,
              sumOfAffordableRent: 0,
              sumOfSQFT: 0,
            },
            marketRent: {
              units: 0,
              sumOfMarketRent: 0,
              sumOfSQFT: 0,
            },
            summariesByType: {},
          },
        },
      ],
    };

    console.log('started: project data');
    // eslint-disable-next-line no-await-in-loop
    await saveProjectV2(newProject);

    console.log('finished: project data');

    console.time('started : unit data');
    // eslint-disable-next-line no-await-in-loop
    await saveUnitsV2(newProjectId, tmpUnits);
    console.timeEnd('started : unit data');

    for (let j = 0; j < tmpUnits.length; j += 1) {
      const unit = tmpUnits[j];

      // eslint-disable-next-line no-await-in-loop
      const inspections = await getInspectionsByUnitIdImp(project.id, unit.id);

      console.time('started: inspection data');
      // eslint-disable-next-line no-await-in-loop
      await saveInspectionsV2(
        newProjectId,
        unit.id,
        inspections.map((inspection) => ({
          ...inspection,
          inspectorName: null,
          buildingId: project.buildings[0].id,
          conditionReport: inspection.conditionReport.map((report) => ({
            ...report,
            group: '',
          })),
          createDate: new Date(),
          updateDate: new Date(),
        }))
      );
      console.timeEnd('started: inspection data');

      // eslint-disable-next-line no-await-in-loop
      await deleteInspectionsByUnitId(project.id, unit.id);
    }

    // eslint-disable-next-line no-await-in-loop
    await deleteProject(project.id);
  }

  await initializeUnitSummaries();

  await saveMigrationVersion({
    id: 'migration',
    version: 2,
  });

  console.log('finish: migration');
};
