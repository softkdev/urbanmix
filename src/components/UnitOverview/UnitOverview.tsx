import { Stack, Typography } from '@mui/material';
import dayjs from 'dayjs';

import { Unit } from '@/shared/interfaces/Project';
import { convertPseudoDateToRealDate } from '@/helpers/common';
import { LeaseLifecycle } from '@/shared/enums';

import { StatusBar } from '../LeaseStatusBar/StatusBar';

export type UnitOverviewProps = {
  unit: Unit;
};

export function UnitOverview({ unit }: UnitOverviewProps) {
  const date = unit.leaseEndDate || unit.actualMoveOutDate;

  return (
    <Stack direction="row" gap="16px">
      <Stack
        gap="12px"
        className="flex-1 rounded-[10px] bg-white bg-opacity-[0.03] px-24 py-20"
      >
        <Stack
          direction="row"
          justifyContent="flex-start"
          alignItems="center"
          gap="8px"
        >
          <StatusBar
            status={
              Array.isArray(unit.currentState) && unit.currentState.length > 0
                ? unit.currentState[unit.currentState.length - 1]
                : (unit.currentState as LeaseLifecycle) || LeaseLifecycle.NOTICE
            }
          />
        </Stack>
        {date && (
          <Typography variant="body2" className="text-stone-200/80">
            {`Lease ends on ${dayjs(convertPseudoDateToRealDate(date)).format(
              'MMM DD, YYYY'
            )}`}
          </Typography>
        )}
      </Stack>

      <Stack
        gap="12px"
        className="flex-1 rounded-[10px] bg-white !bg-opacity-[0.03] px-24 py-20"
      >
        <Typography variant="body2" className="text-stone-200/80">
          {`${unit.numBedrooms} BD | ${unit.numBathrooms} Bath`}
        </Typography>
        <Typography variant="body2" className="text-stone-200/80">
          {`$${unit.affordable ? unit.actualRent : unit.marketRent} | ${
            unit.affordable ? 'Affordable' : 'Market'
          } Rate`}
        </Typography>
      </Stack>

      <Stack
        gap="12px"
        className="flex-1 rounded-[10px] !bg-white !bg-opacity-[0.03] px-24 py-20"
      >
        <Typography variant="body2" className="text-stone-200/80">
          Project Manager: John Doe
        </Typography>
        <Typography variant="body2" className="text-stone-200/80">
          Inspector: John Doe
        </Typography>
      </Stack>
    </Stack>
  );
}
