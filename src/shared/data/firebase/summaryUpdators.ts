import { Unit, Project } from '@/shared/interfaces/ProjectV2';

export const updateUnitSummaryByUpsertingUnit = (
  project: Project,
  oldUnit: Unit | null,
  newUnit: Unit
): Project => {
  const unitCntObj = project.buildings[0].unitSummary.unitCnt;

  if (oldUnit) {
    if (
      oldUnit.currentState === newUnit.currentState &&
      oldUnit.type === newUnit.type
    ) {
      return project;
    }

    if (unitCntObj[oldUnit.currentState]) {
      if (unitCntObj[oldUnit.currentState][oldUnit.type]) {
        unitCntObj[oldUnit.currentState][oldUnit.type] -= 1;
      } else {
        unitCntObj[oldUnit.currentState][oldUnit.type] = 0;
      }
    } else {
      unitCntObj[oldUnit.currentState] = {
        [oldUnit.type]: 0,
      };
    }
  }

  if (unitCntObj[newUnit.currentState]) {
    if (unitCntObj[newUnit.currentState][newUnit.type]) {
      unitCntObj[newUnit.currentState][newUnit.type] += 1;
    } else {
      unitCntObj[newUnit.currentState][newUnit.type] = 1;
    }
  } else {
    unitCntObj[newUnit.currentState] = {
      [newUnit.type]: 0,
    };
  }

  return project;
};

export const updateUnitSummaryByDeletingUnit = (
  project: Project,
  deletedUnit: Unit
): Project => {
  const unitCntObj = project.buildings[0].unitSummary.unitCnt;

  if (unitCntObj[deletedUnit.currentState]) {
    if (unitCntObj[deletedUnit.currentState][deletedUnit.type]) {
      unitCntObj[deletedUnit.currentState][deletedUnit.type] -= 1;
    } else {
      unitCntObj[deletedUnit.currentState][deletedUnit.type] = 0;
    }
  } else {
    unitCntObj[deletedUnit.currentState] = {
      [deletedUnit.type]: 0,
    };
  }

  return project;
};
