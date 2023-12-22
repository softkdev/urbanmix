import { Stack, Typography, Tooltip } from '@mui/material';

import { LeaseLifecycle } from '@/shared/enums';

import UnitStatus from './UnitStatus';

const statusBgColors: Record<LeaseLifecycle, string> = {
  NOTICE: 'rgba(255, 255, 255, 0.60)',
  INSPECT: 'rgba(205, 49, 133, 0.34)',
  TURNOVER: 'rgba(248, 190, 28, 0.50)',
  LEASE: 'rgba(113, 220, 109, 0.40)',
  DONE: 'rgba(255, 255, 255, 0.60)',
};

export type BuildingDetailsViewUnit = {
  id: string;
  numBedrooms: number;
  numBathrooms: number;
  sqft: number;
  leaseEnd: string;
  rent: number;
  status: number;
};

export const labelsMap: Record<keyof BuildingDetailsViewUnit, string> = {
  id: 'Unit ID',
  numBedrooms: 'BR',
  numBathrooms: 'Baths',
  sqft: 'SqFt',
  leaseEnd: 'Lease End',
  rent: 'Rent',
  status: 'Status',
};

export const widthsMap: Record<keyof BuildingDetailsViewUnit, number> = {
  id: 100,
  numBedrooms: 50,
  numBathrooms: 70,
  sqft: 70,
  leaseEnd: 150,
  rent: 70,
  status: 150,
};

export const columnOrder: (keyof BuildingDetailsViewUnit)[] = [
  'id',
  'numBedrooms',
  'numBathrooms',
  'sqft',
  'leaseEnd',
  'rent',
  'status',
];

type UnitDetailsProps = {
  variant: LeaseLifecycle;
  unit: BuildingDetailsViewUnit;
};

const UnitDetails = ({ variant, unit }: UnitDetailsProps) => {
  return (
    <Stack
      direction="row"
      alignItems="center"
      className="h-[24px] rounded-full"
      sx={{
        background: statusBgColors[variant],
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        className="-ml-10px h-full rounded-full bg-[#4A4E6B] px-10"
      >
        {columnOrder.slice(0, columnOrder.length - 1).map((item, index) => (
          <Tooltip key={item} title={unit[item]}>
            <Typography
              variant="captionMedium"
              component="div"
              className={`truncate border-[#6F79A6] px-10 py-2 text-center leading-[8px] text-white ${
                index < columnOrder.length - 1 ? 'border-r-[3px]' : ``
              }`}
              sx={{
                width: `${widthsMap[item]}px`,
              }}
            >
              {unit[item]}
            </Typography>
          </Tooltip>
        ))}
      </Stack>
      <UnitStatus variant={variant} percentage={unit.status} />
    </Stack>
  );
};

export default UnitDetails;
