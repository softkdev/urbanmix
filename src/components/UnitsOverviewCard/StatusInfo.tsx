import { Stack, Typography } from '@mui/material';

import { LeaseLifecycle } from '@/shared/enums';
import { colorsByLeaseLifecycle } from '@/components/LeaseLifecycleBar/LeaseStatusItem';

export type StatusBarProps = {
  units: number;
  percentage: number;
  status: LeaseLifecycle;
  title?: string;
  collapsed?: boolean;
};

export function StatusInfo({
  units,
  percentage,
  title,
  status,
  collapsed = true,
}: StatusBarProps) {
  return (
    <Stack
      direction={collapsed ? 'column' : 'row'}
      alignItems={collapsed ? 'flex-start' : 'center'}
      gap="8px"
    >
      <Stack direction="row" alignItems="center" gap="8px">
        <span
          className="h-12 w-12 rounded-[1px]"
          style={{ background: colorsByLeaseLifecycle[status] }}
        />

        {title && (
          <Typography variant="body2Medium" className="pr-16 text-stone-200">
            {title}
          </Typography>
        )}
      </Stack>

      <Typography variant="caption" className="text-stone-200">
        {`${units} units  |  ${percentage.toFixed(2)}%`}
      </Typography>
    </Stack>
  );
}
