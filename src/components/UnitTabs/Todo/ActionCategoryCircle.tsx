import { Stack } from '@mui/material';
import { twMerge } from 'tailwind-merge';

import AppIcon from '@/components/shared/AppIcon/AppIcon';
import { ActionItemCategory } from '@/shared/interfaces/Project';

import { bgColorClassByCategory, iconNamesByCategory } from './TodoAccordion';

export type ActionCategoryCircleProps = {
  category: ActionItemCategory;
};

export function ActionCategoryCircle({ category }: ActionCategoryCircleProps) {
  return (
    <Stack
      gap="16px"
      direction="row"
      alignItems="center"
      justifyContent="center"
      className={twMerge(
        'h-[40px] w-[40px] rounded-full',
        bgColorClassByCategory[category]
      )}
    >
      <AppIcon
        name={iconNamesByCategory[category]}
        width={34}
        height={34}
        className="text-zinc-900"
      />
    </Stack>
  );
}
