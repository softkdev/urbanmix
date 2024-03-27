import { Stack, Typography } from '@mui/material';

import { LeaseLifecycle } from '@/shared/enums';

import {
  colorsByLeaseLifecycle,
  labelsByLeaseLifecycle,
} from '@/components/LeaseLifecycleBar/LeaseStatusItem';

export type StatusBarProps = {
  status: LeaseLifecycle;
  units: number;
};

export default function OcupancyStatusCard({ status, units }: StatusBarProps) {
  return (
    <Stack direction="row" gap="8px" justifyContent="space-between">
      <Stack direction="row" alignItems="center" gap="8px">
        <span
          className="h-12 w-12 rounded-[1px]"
          style={{ background: colorsByLeaseLifecycle[status] }}
        />

        <Typography
          variant="caption2"
          className="leading-tight tracking-tight text-stone-200/80"
        >
          {labelsByLeaseLifecycle[status]}
        </Typography>
      </Stack>

      <Typography variant="caption" className="text-stone-200/80">
        {units}
      </Typography>
    </Stack>
  );
}
