import { LinearProgress } from '@mui/material';

import { ActionItemCategory } from '@/shared/interfaces/Project';
import {
  getActionBgColorByCategory,
  getActionColorByCategory,
} from '@/helpers/common';

export type ProgressBarProps = {
  category: ActionItemCategory;
};

export function ProgressBar({ category }: ProgressBarProps) {
  const porgressColor = getActionColorByCategory(category);
  const bgColor = getActionBgColorByCategory(category);
  return (
    <div className="m-auto w-full p-2">
      <LinearProgress
        sx={{
          backgroundColor: bgColor,
          '& .MuiLinearProgress-bar': {
            backgroundColor: porgressColor,
          },
        }}
        variant="determinate"
        value={Math.random() * 100}
      />
    </div>
  );
}
