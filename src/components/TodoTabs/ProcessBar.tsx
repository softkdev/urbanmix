import { Typography } from '@mui/material';

import { ActionItemCategory } from '@/shared/interfaces/Project';
import { getActionColorByCategory } from '../UnitTabs/ActionsTabContent';

export const labelsByActionItemCategory: Record<ActionItemCategory, string> = {
  inspect: 'Inspection',
  makeReady: 'Make Ready',
  lease: 'Renewal',
  general: 'General',
};

export type ProcessBarProps = {
  category: ActionItemCategory;
};

export function ProcessBar({ category }: ProcessBarProps) {
  return (
    <div
      style={{
        borderWidth: 1,
        borderColor: getActionColorByCategory(category),
      }}
      className="flex h-20 items-center justify-center rounded px-6 py-4"
    >
      <Typography
        variant="caption2"
        className="w-fit"
        style={{ color: getActionColorByCategory(category) }}
      >{`${labelsByActionItemCategory[category]}`}</Typography>
    </div>
  );
}
