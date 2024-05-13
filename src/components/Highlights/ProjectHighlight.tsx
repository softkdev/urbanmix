import { useState, useMemo } from 'react';
import { twMerge } from 'tailwind-merge';
import {
  Stack,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';

import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

import { LeaseLifecycle } from '@/shared/enums';
import { Unit } from '@/shared/interfaces/Project';

import ProjectOverview from './ProjectOverview/ProjectOverview';
import OccupancyOverview from './OccupancyOverview/OccupancyOverview';
import { HighlightCard } from './HighlightCard';

export type ProjectHighlightProps = {
  units: Unit[];
};

export function ProjectHighlight({ units }: ProjectHighlightProps) {
  const [isExpanded, setIsExpanded] = useState(true);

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
            {totalUnits} units
          </Typography>
        ),
        content: (
          <ProjectOverview
            marketUnits={marketRentUnits}
            affordableUnits={affordableUnits}
            data={data}
          />
        ),
        className: 'w-[40%] min-w-[500px] rounded-b-[10px] rounded-t-none',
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
        className: 'w-[30%] min-w-[350px] rounded-b-[10px] rounded-t-none',
      },
    ];
  }, [units]);

  return (
    <Accordion
      className="!mt-0 !bg-transparent !pb-0"
      sx={{
        '& .MuiButtonBase-root': {
          paddingBottom: '0 !important',
          minHeight: '30px',
          borderBottom: '2px solid #e6e3e31f',
        },
        '& .Mui-expanded': {
          minHeight: '30px',
        },
      }}
      expanded={isExpanded}
      onChange={(_e, expanded) => setIsExpanded(!!expanded)}
    >
      <AccordionSummary
        expandIcon={<ExpandMoreIcon />}
        aria-controls="panel1-content"
        id="panel1-header"
        className="!mb-0 justify-start gap-8 !border-b-2 !border-b-stone-200/10 !p-0 !pb-15"
        sx={{
          '& .MuiAccordionSummary-content': {
            flexGrow: 0,
            paddingTop: '14px',
            paddingBottom: '12px',
            margin: '0 !important',
          },
          '& .MuiSvgIcon-root': {
            color: 'white',
          },
        }}
      >
        <Typography variant="body1" className="text-white">
          Insights
        </Typography>
      </AccordionSummary>
      <AccordionDetails className="overflow-hidden !p-0">
        <Stack direction="row" gap="16px">
          {overviews.map((overview) => (
            <HighlightCard
              key={overview.id}
              title={overview.title}
              rightWidget={overview.rightWidget}
              className={twMerge('border-t-none', overview.className)}
            >
              {overview.content}
            </HighlightCard>
          ))}
        </Stack>
      </AccordionDetails>
    </Accordion>
  );
}
