import AppIcon from '@/components/shared/AppIcon/AppIcon';
import { Stack } from '@mui/material';

type PriorityCellProps = {
  priority: number;
};

export function PriorityCell({ priority }: PriorityCellProps) {
  const label =
    priority === 0 ? 'Overdue' : priority === 1 ? 'Due Now' : 'Due Soon';

  return (
    <Stack direction="row" alignItems="center" gap="5px">
      {priority === 0 && <AppIcon name="warning" />}
      <p className="text-[10px] text-stone-200">{label}</p>
    </Stack>
  );
}
