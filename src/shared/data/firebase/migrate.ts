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
} from '@/shared/data/data_connector';

import { Building, Unit } from '@/shared/interfaces/ProjectV1';
import {
  Project as ProjectV2,
  Unit as UnitV2,
} from '@/shared/interfaces/Project';

const getUnitCntByTypes = (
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

export const initializeUnitSummaries = async () => {
  const projects = await getProjectsV2();

  for (let i = 0; i < projects.length; i += 1) {
    const project = projects[i];
    // eslint-disable-next-line no-await-in-loop
    const units = await getUnitsByProjectIdV2(project.id);

    const newProject: ProjectV2 = {
      ...project,
      buildings: [
        {
          ...project.buildings[0],
          unitSummary: {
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
      projectId: newProjectId,
      buildingId: project.buildings[0].id,
      affordable:
        // eslint-disable-next-line no-unneeded-ternary
        unit.affordable === true ||
        (unit.affordable as unknown as string) === 'Affordable'
          ? true
          : false,
      inspections: undefined,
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
          buildingId: project.buildings[0].id,
          conditionReport: inspection.conditionReport || [],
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

  console.log('finish: migration');
};
