import { useMemo } from 'react';
import { Stack, Typography, Button } from '@mui/material';

import { UnitSummary } from '@/shared/interfaces/Project';
import { LeaseLifecycle } from '@/shared/enums';

import ProjectOverview from './ProjectOverview/ProjectOverview';
import OccupancyOverview from './OccupancyOverview/OccupancyOverview';
import ActionOverview, { mockActions } from './ActionOverview/ActionOverview';
import { HighlightCard } from './HighlightCard';

export type PortfolioHighlightProps = {
  unitSummaries: UnitSummary[];
};

export function PortfolioHighlight({ unitSummaries }: PortfolioHighlightProps) {
  const overviews = useMemo(() => {
    const unitSummary = unitSummaries.reduce(
      (acc, summary) => {
        const mergedUnitCnt = { ...acc.unitCnt };

        Object.values(LeaseLifecycle).forEach((v) => {
          const obj = summary.unitCnt[v];

          Object.keys(obj).forEach((key) => {
            if (mergedUnitCnt[v][key]) {
              mergedUnitCnt[v][key] += obj[key];
            } else {
              mergedUnitCnt[v][key] = obj[key];
            }
          });
        });

        const mergedSummariesByType = { ...acc.summariesByType };

        Object.keys(summary.summariesByType).forEach((key) => {
          const obj = summary.summariesByType[key];

          if (mergedSummariesByType[key]) {
            mergedSummariesByType[key] = {
              units: mergedSummariesByType[key].units + obj.units,
              avgMarketPrice:
                mergedSummariesByType[key].avgMarketPrice + obj.avgMarketPrice,
              avgAffordablePrice:
                mergedSummariesByType[key].avgAffordablePrice +
                obj.avgAffordablePrice,
            };
          } else {
            mergedSummariesByType[key] = { ...obj };
          }
        });

        return {
          unitCnt: mergedUnitCnt,
          summariesByType: mergedSummariesByType,
          affordableRent: {
            sumOfAffordableRent:
              acc.affordableRent.sumOfAffordableRent +
              summary.affordableRent.sumOfAffordableRent,
            sumOfSQFT:
              acc.affordableRent.sumOfSQFT + summary.affordableRent.sumOfSQFT,
            units: acc.affordableRent.units + summary.affordableRent.units,
          },
          marketRent: {
            sumOfMarketRent:
              acc.marketRent.sumOfMarketRent +
              summary.marketRent.sumOfMarketRent,
            sumOfSQFT: acc.marketRent.sumOfSQFT + summary.marketRent.sumOfSQFT,
            units: acc.marketRent.units + summary.marketRent.units,
          },
        };
      },
      {
        unitCnt: {
          [LeaseLifecycle.NOTICE]: {},
          [LeaseLifecycle.INSPECT]: {},
          [LeaseLifecycle.TURNOVER]: {},
          [LeaseLifecycle.LEASE]: {},
          [LeaseLifecycle.DONE]: {},
        },
        affordableRent: {
          sumOfAffordableRent: 0,
          sumOfSQFT: 0,
          units: 0,
        },
        marketRent: {
          sumOfMarketRent: 0,
          sumOfSQFT: 0,
          units: 0,
        },
        summariesByType: {},
      }
    );

    const totalUnits =
      unitSummary.marketRent.units + unitSummary.affordableRent.units;
    const occupiedUnits = Object.values(
      unitSummary.unitCnt[LeaseLifecycle.DONE]
    ).reduce((acc, item) => acc + item, 0);
    const occupancyPercentage = (occupiedUnits / totalUnits) * 100;

    return [
      {
        id: 0,
        title: 'Overview',
        rightWidget: (
          <Typography
            variant="body2Medium"
            className="tracking-[0.4px] text-stone-200/80"
          >
            {`${unitSummaries.length} Projects  |  ${totalUnits} Units`}
          </Typography>
        ),
        content: (
          <ProjectOverview
            marketUnits={unitSummary.marketRent.units}
            affordableUnits={unitSummary.affordableRent.units}
            data={Object.keys(unitSummary.summariesByType).map((unitType) => ({
              type: unitType,
              units: unitSummary.summariesByType[unitType].units,
              market: unitSummary.summariesByType[unitType].avgMarketPrice,
              affordable:
                unitSummary.summariesByType[unitType].avgAffordablePrice,
            }))}
          />
        ),
        className: 'w-[40%] min-w-[420px]',
      },
      {
        id: 1,
        title: 'Occupancy',
        rightWidget: (
          <Typography
            variant="body2Medium"
            className="tracking-[0.4px] text-stone-200/80"
          >
            {occupancyPercentage.toFixed(2)}%
          </Typography>
        ),
        content: (
          <OccupancyOverview
            vacancyDays={102}
            compare={8}
            stats={Object.values(LeaseLifecycle).map((v) => ({
              status: v,
              units: Object.values(unitSummary.unitCnt[v]).reduce(
                (acc, item) => acc + item,
                0
              ),
            }))}
          />
        ),
        className: 'w-[30%] min-w-[350px]',
      },
      {
        id: 2,
        title: (
          <Stack direction="row" gap="8px" alignItems="center">
            <Typography
              variant="body2Medium"
              className="font-semibold text-stone-200"
            >
              Action
            </Typography>
            <div className="rounded-sm bg-rose-600 px-3 py-1 text-[10px] text-white">
              13
            </div>
          </Stack>
        ),
        rightWidget: (
          <Button
            variant="contained"
            className="!h-[22px] !min-h-[20px] w-[70px] !bg-stone-200/80 text-xs font-medium leading-[14px] tracking-tight !text-gray-950"
          >
            View All
          </Button>
        ),
        content: <ActionOverview actions={mockActions} />,
        className: 'w-[30%] min-w-[350px]',
      },
    ];
  }, [unitSummaries]);

  return (
    <Stack direction="row" gap="16px">
      {overviews.map((overview) => (
        <HighlightCard
          key={overview.id}
          title={overview.title}
          rightWidget={overview.rightWidget}
          className={overview.className}
        >
          {overview.content}
        </HighlightCard>
      ))}
    </Stack>
  );
}
