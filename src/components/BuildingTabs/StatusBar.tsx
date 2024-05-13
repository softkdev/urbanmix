import { Typography } from '@mui/material';

import { ActionItemCategory } from '@/shared/interfaces/Project';

const colors: Record<ActionItemCategory, string> = {
  inspect: '#FF7395',
  makeReady: '#F4AB6F',
  lease: '#8FD3CD',
  general: '#FAFAFA',
};
const labels: Record<ActionItemCategory, string> = {
  inspect: 'Inspection',
  makeReady: 'Make Ready',
  lease: 'Lease',
  general: 'General',
};

export type StatusBarProps = {
  status: ActionItemCategory;
};

export function StatusBar({ status }: StatusBarProps) {
  return (
    <div
      style={{
        borderWidth: 1,
        borderColor: colors[status],
      }}
      className="flex h-20 w-fit items-center justify-center rounded px-6 py-4"
    >
      <Typography
        variant="caption2"
        className="w-fit"
        style={{ color: colors[status] }}
      >{`${labels[status]}`}</Typography>
    </div>
  );
}
