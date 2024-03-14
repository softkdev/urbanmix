import { Stack } from '@mui/material';

import { LeaseLifecycle } from '@/shared/enums';

import OcupancyStatusCard from './OccupancyStatusCard';
import VacancyCard from './VacancyCard';

export type OccupancyOverviewProps = {
  vacancyDays: number;
  compare: number;
  stats: {
    status: LeaseLifecycle;
    units: number;
  }[];
};

export default function OccupancyOverview({
  vacancyDays,
  compare,
  stats,
}: OccupancyOverviewProps) {
  return (
    <Stack direction="row" gap="16px" className="w-full">
      <VacancyCard vacancyDays={vacancyDays} compare={compare} />

      <Stack gap="4px" className="w-[180px] rounded-lg bg-white/[0.08] p-10">
        {stats.map((stat) => (
          <OcupancyStatusCard
            status={stat.status}
            key={stat.status}
            units={stat.units}
          />
        ))}
      </Stack>
    </Stack>
  );
}
