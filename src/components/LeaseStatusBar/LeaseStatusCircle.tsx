import { Stack } from '@mui/material';

import { LeaseLifecycle } from '@/shared/enums';
import AppIcon from '@/components/shared/AppIcon/AppIcon';

import {
  colorsByLeaseLifecycle,
  iconNamesByLeaseLifecycle,
} from './LeaseStatusBar';

export type LeaseStatusCircleProps = {
  status: LeaseLifecycle;
};

export function LeaseStatusCircle({ status }: LeaseStatusCircleProps) {
  return (
    <Stack
      gap="16px"
      direction="row"
      className="h-30 w-30 rounded-full"
      alignItems="center"
      justifyContent="center"
      sx={{ backgroundColor: colorsByLeaseLifecycle[status] }}
    >
      <AppIcon
        name={iconNamesByLeaseLifecycle[status]}
        width={24}
        height={24}
        className="text-zinc-900"
      />
    </Stack>
  );
}
