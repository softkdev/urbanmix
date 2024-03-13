import { Typography } from '@mui/material';

import AppIcon from '@/components/shared/AppIcon/AppIcon';
import { colorsByLeaseLifecycle } from '@/components/LeaseLifecycleBar/LeaseStatusItem';

import { LeaseLifecycle } from '@/shared/enums';

export type ActionInfoRowProps = {
  type: LeaseLifecycle;
  description?: string;
};

export default function ActionInfoRow({
  type,
  description,
}: ActionInfoRowProps) {
  const STR = 'The Dime, Unit 2A > Schedule inspection for...';

  return (
    <Typography
      variant="caption"
      className="flex gap-[12px] leading-[14px] tracking-tight text-stone-200/80"
      align="center"
    >
      <AppIcon name="info" style={{ color: colorsByLeaseLifecycle[type] }} />
      {description || STR}
    </Typography>
  );
}
