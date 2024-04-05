import { Typography, Stack } from '@mui/material';
import dayjs from 'dayjs';

import AppIcon from '@/components/shared/AppIcon/AppIcon';

export type ActionInfoRowProps = {
  id: string;
  color: string;
  inspectionId: string;
  actionInfo: string;
  dueDate: Date | null;
  overdue?: boolean;
  completed?: boolean;
  onClick?(id: string): void;
};

export default function ActionInfoRow({
  id,
  color,
  actionInfo,
  inspectionId,
  dueDate,
  overdue,
  completed,
  onClick,
}: ActionInfoRowProps) {
  const handleClick = () => {
    if (onClick) {
      onClick(id);
    }
  };

  const extractIdPrefix = () => {
    return inspectionId?.startsWith('INS_')
      ? inspectionId.slice(4)
      : inspectionId;
  };

  const displayInfo = () => (
    <>
      <span className="underline">#{extractIdPrefix()}</span> {actionInfo} due{' '}
      {dayjs(dueDate).format('DD MMM YYYY')}
    </>
  );

  return (
    <Stack
      direction="row"
      gap="12px"
      alignItems="center"
      onClick={handleClick}
      className="cursor-pointer"
    >
      <AppIcon name="exclamationMark" style={{ color }} />
      <Typography
        variant="caption"
        className="truncate leading-[14px] tracking-tight text-stone-200/80"
        align="center"
      >
        {completed ? (
          <del className="h-14">{displayInfo()}</del>
        ) : (
          displayInfo()
        )}
      </Typography>

      {!completed && overdue && (
        <div className="rounded bg-stone-200/20 px-4 py-2 text-[8px] font-semibold capitalize leading-[14px] tracking-tight text-stone-200">
          overdue
        </div>
      )}
    </Stack>
  );
}
