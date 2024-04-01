import { Typography, Stack } from '@mui/material';

import AppIcon from '@/components/shared/AppIcon/AppIcon';

export type ActionInfoRowProps = {
  id: string;
  color: string;
  actionInfo: string;
  overdue?: boolean;
  completed?: boolean;
  onClick?(id: string): void;
};

export default function ActionInfoRow({
  id,
  color,
  actionInfo,
  overdue,
  completed,
  onClick,
}: ActionInfoRowProps) {
  const handleClick = () => {
    if (onClick) {
      onClick(id);
    }
  };

  const labelCom = (
    <Typography
      variant="caption"
      className="truncate leading-[14px] tracking-tight text-stone-200/80"
      align="center"
    >
      {actionInfo}
    </Typography>
  );

  return (
    <Stack
      direction="row"
      gap="12px"
      alignItems="center"
      onClick={handleClick}
      className="cursor-pointer"
    >
      <AppIcon name="info" style={{ color }} />
      {completed ? <del>{labelCom}</del> : labelCom}
      {!completed && overdue && (
        <div className="rounded bg-stone-200/20 px-4 py-2 text-[8px] font-semibold capitalize leading-[14px] tracking-tight text-stone-200">
          overdue
        </div>
      )}
    </Stack>
  );
}
