import { Stack, Typography } from '@mui/material';

import { colorsByLeaseLifecycle } from '@/components/LeaseLifecycleBar/LeaseStatusItem';
import { LeaseLifecyelLabel } from '@/components/UnitsOverviewCard/UnitsOverviewCard';

import { LeaseLifecycle } from '@/shared/enums';

export type StatusBarProps = {
  status: LeaseLifecycle;
  value?: number;
};

export default function OcupancyStatusCard({
  status,
  value = 70,
}: StatusBarProps) {
  return (
    <Stack
      direction="row"
      gap="8px"
      justifyContent="space-between"
      className="mt-[5px]"
    >
      <Stack direction="row" alignItems="center" gap="8px">
        <span
          className="h-12 w-12 rounded-[1px]"
          style={{ background: colorsByLeaseLifecycle[status] }}
        />

        <Typography
          variant="body2Medium"
          className="pr-16 text-xs font-normal leading-tight tracking-tight text-stone-200/80"
        >
          {LeaseLifecyelLabel[status]}
        </Typography>
      </Stack>

      <Typography variant="caption" className="text-sm text-stone-200/80">
        {value}
      </Typography>
    </Stack>
  );
}
