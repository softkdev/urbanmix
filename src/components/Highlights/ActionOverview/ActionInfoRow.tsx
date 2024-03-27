import { Typography, Stack, Chip } from '@mui/material';

import AppIcon from '@/components/shared/AppIcon/AppIcon';
import { ActionItemStatus } from '@/shared/interfaces/Project';

function getColorByStatus(status: ActionItemStatus) {
  if (status === 'active') {
    return 'primary';
  }

  if (status === 'done') {
    return 'success';
  }

  return 'default';
}

export type ActionInfoRowProps = {
  id: string;
  color: string;
  actionInfo: string;
  status?: ActionItemStatus;
  onClick?(id: string): void;
};

export default function ActionInfoRow({
  id,
  color,
  actionInfo,
  status,
  onClick,
}: ActionInfoRowProps) {
  const handleClick = () => {
    if (onClick) {
      onClick(id);
    }
  };

  return (
    <Stack
      direction="row"
      gap="12px"
      alignItems="center"
      onClick={handleClick}
      className="cursor-pointer"
    >
      <AppIcon name="info" style={{ color }} />
      <Typography
        variant="caption"
        className="truncate leading-[14px] tracking-tight text-stone-200/80"
        align="center"
      >
        {actionInfo}
      </Typography>
      {status && (
        <Chip
          variant="outlined"
          label={status}
          size="small"
          color={getColorByStatus(status)}
          className="rounded-md"
        />
      )}
    </Stack>
  );
}
