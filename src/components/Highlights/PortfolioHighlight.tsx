import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Stack, Typography, Button } from '@mui/material';

import { Unit, ActionItem, Project } from '@/shared/interfaces/Project';
import { LeaseLifecycle } from '@/shared/enums';
import { convertPseudoDateToRealDate } from '@/helpers/common';

import ProjectOverview from './ProjectOverview/ProjectOverview';
import OccupancyOverview from './OccupancyOverview/OccupancyOverview';
import ActionOverview from './ActionOverview/ActionOverview';
import { HighlightCard } from './HighlightCard';

const today = new Date();

export type PortfolioHighlightProps = {
  projects: number;
  units: Unit[];
  actions: (ActionItem & {
    project: Project;
  })[];
  onClickActionItem: (actionId: string) => void;
};

export function PortfolioHighlight({
  projects,
  units,
  actions,
  onClickActionItem,
}: PortfolioHighlightProps) {
  const actionItems = useMemo(
    () =>
      actions.map((action) => ({
        id: action.id,
        category: action.category,
        suffix: `${action.project.name}, Unit ${action.unitId} >  `,
        actionInfo: action.title,
        overdue: today > (convertPseudoDateToRealDate(action.dueDate) || today),
        dueDate: convertPseudoDateToRealDate(action.dueDate),
        completed: action.status === 'done' || action.status === 'ignored',
      })),
    [actions]
  );

  const overviews = useMemo(() => {
    const totalUnits = units.length;
    const marketRentUnits = units.filter((unit) => !unit.affordable).length;
    const affordableUnits = units.filter((unit) => unit.affordable).length;

    const occupiedUnits = units.filter(
      (unit) => unit.currentState === LeaseLifecycle.DONE
    ).length;

    const occupancyPercentage = (occupiedUnits / totalUnits) * 100;

    const unitTypes: Record<string, string> = {};

    units.forEach((unit) => {
      if (!Number.isNaN(unit.numBedrooms)) {
        unitTypes[`${unit.numBedrooms}`] = `${unit.numBedrooms} BR`;
      }
    });

    unitTypes[`0`] = 'Studio';

    const data = Object.keys(unitTypes).map((unitType) => {
      const filteredUnits = units.filter(
        (unit) => unitType === (unit.numBedrooms ? `${unit.numBedrooms}` : '0')
      );
      const filteredMarketUnits = filteredUnits.filter(
        (unit) => !unit.affordable
      );
      const filteredAffordableUnits = filteredUnits.filter(
        (unit) => unit.affordable
      );

      return {
        type: unitType,
        units: filteredUnits.length,
        avgMarketRent: filteredMarketUnits.length
          ? filteredMarketUnits.reduce(
              (acc, item) => acc + (item.actualRent || 0),
              0
            ) / filteredMarketUnits.length
          : null,
        avgAffordableRent:
          filteredAffordableUnits.length > 0
            ? filteredAffordableUnits.reduce(
                (acc, item) => acc + (item.actualRent || 0),
                0
              ) / filteredAffordableUnits.length
            : null,
      };
    });

    return [
      {
        id: 0,
        title: 'Overview',
        rightWidget: (
          <Typography
            variant="body2Medium"
            className="tracking-[0.4px] text-stone-200/80"
          >
            {`${projects} Projects  |  ${totalUnits} Units`}
          </Typography>
        ),
        content: (
          <ProjectOverview
            marketUnits={marketRentUnits}
            affordableUnits={affordableUnits}
            data={data}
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
              units: units.filter((unit) => unit.currentState === v).length,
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
              {actionItems.length}
            </div>
          </Stack>
        ),
        rightWidget: (
          <Link to="/todo">
            <Button
              variant="contained"
              className="!h-[22px] !min-h-[20px] w-[70px] !bg-stone-200/80 text-xs font-medium leading-[14px] tracking-tight !text-gray-950"
            >
              View All
            </Button>
          </Link>
        ),
        content: (
          <ActionOverview actions={actionItems} onClick={onClickActionItem} />
        ),
        className: 'w-[30%] min-w-[350px]',
      },
    ];
  }, [actionItems, onClickActionItem, projects, units]);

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
