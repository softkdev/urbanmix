import { Typography } from '@mui/material';

import { LeaseLifecycle } from '@/shared/enums';
import {
  colorsByLeaseLifecycle,
  labelsByLeaseLifecycle,
} from '@/components/LeaseLifecycleBar/LeaseStatusItem';

export type StatusBarProps = {
  status: LeaseLifecycle;
};

export function StatusBar({ status }: StatusBarProps) {
  return (
    <div
      style={{
        borderWidth: 1,
        borderColor: colorsByLeaseLifecycle[status],
      }}
      className="flex h-20 w-fit items-center justify-center rounded px-6 py-4"
    >
      <Typography
        variant="caption2"
        className="w-fit"
        style={{ color: colorsByLeaseLifecycle[status] }}
      >{`${labelsByLeaseLifecycle[status]}`}</Typography>
    </div>
  );
}
