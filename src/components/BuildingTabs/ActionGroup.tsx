import { useMemo } from 'react';
import { Stack, Divider } from '@mui/material';
import { twMerge } from 'tailwind-merge';

import { ActionItem, ActionItemCategory } from '@/shared/interfaces/Project';
import { convertPseudoDateToRealDate } from '@/helpers/common';

import {
  borderColorClassByCategory,
  labelByCategory,
} from '@/components/UnitTabs/Todo/TodoAccordion';

import { ActionCategoryCircle } from '@/components/UnitTabs/Todo/ActionCategoryCircle';

const oneDayGap = 1 * 24 * 60 * 60 * 1000;

export type ActionGroupProps = {
  unitId: string;
  category: ActionItemCategory;
  actionItems: ActionItem[];
  onClick(): void;
};

export function ActionGroup({
  unitId,
  category,
  actionItems,
  onClick,
}: ActionGroupProps) {
  const hasOverdue = useMemo(() => {
    return actionItems.find((actionItem) => {
      const dueDate = convertPseudoDateToRealDate(actionItem.dueDate);

      let priority: number = 2;

      if (dueDate) {
        const adayAgo = new Date(dueDate.getTime() - oneDayGap);
        const adayLater = new Date(dueDate.getTime() + oneDayGap);
        const now = new Date();

        priority = now > adayLater ? 0 : priority;
        priority = now <= adayAgo ? 1 : priority;
      }

      return priority === 0;
    });
  }, [actionItems]);

  return (
    <Stack
      direction="row"
      gap="22px"
      alignItems="center"
      className={twMerge(
        'cursor-pointer rounded-xl border-[3px] border-solid px-32 py-10 text-white',
        borderColorClassByCategory[category]
      )}
      onClick={onClick}
    >
      <ActionCategoryCircle category={category} />

      <Stack direction="row" gap="8px" alignItems="center">
        <span className="text-sm font-semibold capitalize tracking-tight">
          {unitId}
        </span>
        <Divider orientation="vertical" className="h-16 border-white" />
        <span className="text-sm capitalize tracking-tight">
          {labelByCategory[category]} Tasks
        </span>
        {hasOverdue ? (
          <>
            <Divider orientation="vertical" className="h-16 border-white" />
            <span className="text-sm tracking-tight">Overdue</span>
          </>
        ) : null}
      </Stack>
    </Stack>
  );
}
