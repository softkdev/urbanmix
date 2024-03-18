import { Unit, Project } from '@/shared/interfaces/Project';

export const updateUnitSummaryByUpsertingUnit = (
  project: Project,
  oldUnit: Unit | null,
  newUnit: Unit
): Project => {
  const { unitCnt, affordableRent, marketRent, summariesByType } =
    project.buildings[0].unitSummary;

  if (oldUnit) {
    if (unitCnt[oldUnit.currentState]) {
      if (unitCnt[oldUnit.currentState][oldUnit.type]) {
        unitCnt[oldUnit.currentState][oldUnit.type] -= 1;
      } else {
        unitCnt[oldUnit.currentState][oldUnit.type] = 0;
      }
    } else {
      unitCnt[oldUnit.currentState] = {
        [oldUnit.type]: 0,
      };
    }

    if (oldUnit.affordable) {
      affordableRent.units = affordableRent.units
        ? affordableRent.units - 1
        : 0;
      affordableRent.sumOfAffordableRent = affordableRent.sumOfAffordableRent
        ? affordableRent.sumOfAffordableRent - (oldUnit.actualRent || 0)
        : 0;
      affordableRent.sumOfSQFT = affordableRent.sumOfSQFT
        ? affordableRent.sumOfSQFT - (oldUnit.sqft || 0)
        : 0;
    } else {
      marketRent.units = marketRent.units ? marketRent.units - 1 : 0;
      marketRent.sumOfMarketRent = marketRent.sumOfMarketRent
        ? marketRent.sumOfMarketRent - (oldUnit.marketRent || 0)
        : 0;
      marketRent.sumOfSQFT = marketRent.sumOfSQFT
        ? marketRent.sumOfSQFT - (oldUnit.sqft || 0)
        : 0;
    }

    const summary = summariesByType[oldUnit.type];

    if (summary) {
      summariesByType[oldUnit.type].units = summary.units
        ? summary.units - 1
        : 0;

      if (oldUnit.affordable) {
        summariesByType[oldUnit.type].avgAffordablePrice =
          summary.avgAffordablePrice
            ? summary.avgAffordablePrice - (oldUnit.actualRent || 0)
            : 0;
      } else {
        summariesByType[oldUnit.type].avgMarketPrice = summary.avgMarketPrice
          ? summary.avgMarketPrice - (oldUnit.marketRent || 0)
          : 0;
      }
    } else {
      summariesByType[oldUnit.type] = {
        units: 0,
        avgMarketPrice: 0,
        avgAffordablePrice: 0,
      };
    }
  }

  if (unitCnt[newUnit.currentState]) {
    if (unitCnt[newUnit.currentState][newUnit.type]) {
      unitCnt[newUnit.currentState][newUnit.type] += 1;
    } else {
      unitCnt[newUnit.currentState][newUnit.type] = 1;
    }
  } else {
    unitCnt[newUnit.currentState] = {
      [newUnit.type]: 1,
    };
  }

  if (newUnit.affordable) {
    affordableRent.units = affordableRent.units ? affordableRent.units + 1 : 1;
    affordableRent.sumOfAffordableRent = affordableRent.sumOfAffordableRent
      ? affordableRent.sumOfAffordableRent + (newUnit.actualRent || 0)
      : newUnit.actualRent || 0;
    affordableRent.sumOfSQFT = affordableRent.sumOfSQFT
      ? affordableRent.sumOfSQFT + (newUnit.sqft || 0)
      : newUnit.sqft || 0;
  } else {
    marketRent.units = marketRent.units ? marketRent.units + 1 : 1;
    marketRent.sumOfMarketRent = marketRent.sumOfMarketRent
      ? marketRent.sumOfMarketRent + (newUnit.marketRent || 0)
      : newUnit.marketRent || 0;
    marketRent.sumOfSQFT = marketRent.sumOfSQFT
      ? marketRent.sumOfSQFT + (newUnit.sqft || 0)
      : newUnit.sqft || 0;
  }

  const summary = summariesByType[newUnit.type];

  if (summary) {
    summariesByType[newUnit.type].units = summary.units ? summary.units + 1 : 0;

    if (newUnit.affordable) {
      summariesByType[newUnit.type].avgAffordablePrice =
        summary.avgAffordablePrice
          ? summary.avgAffordablePrice + (newUnit.actualRent || 0)
          : 0;
    } else {
      summariesByType[newUnit.type].avgMarketPrice = summary.avgMarketPrice
        ? summary.avgMarketPrice + (newUnit.marketRent || 0)
        : 0;
    }
  } else {
    summariesByType[newUnit.type] = {
      units: 1,
      avgMarketPrice: !newUnit.affordable ? newUnit.marketRent || 0 : 0,
      avgAffordablePrice: newUnit.affordable ? newUnit.actualRent || 0 : 0,
    };
  }

  return project;
};

export const updateUnitSummaryByDeletingUnit = (
  project: Project,
  deletedUnit: Unit
): Project => {
  const { unitCnt, affordableRent, marketRent } =
    project.buildings[0].unitSummary;

  if (unitCnt[deletedUnit.currentState]) {
    if (unitCnt[deletedUnit.currentState][deletedUnit.type]) {
      unitCnt[deletedUnit.currentState][deletedUnit.type] -= 1;
    } else {
      unitCnt[deletedUnit.currentState][deletedUnit.type] = 0;
    }
  } else {
    unitCnt[deletedUnit.currentState] = {
      [deletedUnit.type]: 0,
    };
  }

  if (deletedUnit.affordable) {
    affordableRent.units = affordableRent.units ? affordableRent.units - 1 : 0;
    affordableRent.sumOfAffordableRent = affordableRent.sumOfAffordableRent
      ? affordableRent.sumOfAffordableRent - (deletedUnit.actualRent || 0)
      : 0;
    affordableRent.sumOfSQFT = affordableRent.sumOfSQFT
      ? affordableRent.sumOfSQFT - (deletedUnit.sqft || 0)
      : 0;
  } else {
    marketRent.units = marketRent.units ? marketRent.units - 1 : 0;
    marketRent.sumOfMarketRent = marketRent.sumOfMarketRent
      ? marketRent.sumOfMarketRent - (deletedUnit.marketRent || 0)
      : 0;
    marketRent.sumOfSQFT = marketRent.sumOfSQFT
      ? marketRent.sumOfSQFT - (deletedUnit.sqft || 0)
      : 0;
  }

  return project;
};
