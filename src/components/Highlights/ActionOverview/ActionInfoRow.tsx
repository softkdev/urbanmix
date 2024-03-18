import { Typography, Stack } from '@mui/material';

import AppIcon from '@/components/shared/AppIcon/AppIcon';

export type ActionInfoRowProps = {
  color: string;
  actionInfo: string;
};

export default function ActionInfoRow({
  color,
  actionInfo,
}: ActionInfoRowProps) {
  return (
    <Stack direction="row" gap="12px" alignItems="center">
      <AppIcon name="info" style={{ color }} />
      <Typography
        variant="caption"
        className="truncate leading-[14px] tracking-tight text-stone-200/80"
        align="center"
      >
        {actionInfo}
      </Typography>
    </Stack>
  );
}
