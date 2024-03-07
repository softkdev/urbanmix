import { Stack, Typography } from '@mui/material';

import { LeaseLifecycle } from '@/shared/enums';
import { colorsByLeaseLifecycle } from '@/components/LeaseLifecycleBar/LeaseStatusItem';

export type StatusBarProps = {
  percentage: number;
  status: LeaseLifecycle;
};

export function StatusBar({ percentage, status }: StatusBarProps) {
  return (
    <Stack direction="row" justifyContent="center" alignItems="center" gap={1}>
      <Stack
        direction="row"
        alignItems="flex-start"
        className="relative h-10 w-40"
      >
        <div
          className="h-10 w-full rounded-2xl"
          style={{
            background: colorsByLeaseLifecycle[status],
            opacity: 0.5,
          }}
        />
        <div
          className="absolute left-0 top-0 h-10 rounded-2xl"
          style={{
            background: colorsByLeaseLifecycle[status],
            opacity: 1,
            width: `${percentage}%`,
          }}
        />
      </Stack>
      <Typography
        variant="caption"
        className="w-fit text-stone-200"
      >{`${percentage}%`}</Typography>
    </Stack>
  );
}
