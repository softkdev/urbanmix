import { useMemo } from 'react';
import { Stack } from '@mui/material';

import { ActionItem, ActionItemCategory } from '@/shared/interfaces/Project';

import { ActionGroup } from './ActionGroup';

const actionCategoryList: ActionItemCategory[] = [
  'inspect',
  'makeReady',
  'lease',
  'general',
];

export type ActionGroupListProps = {
  actionItems: ActionItem[];
  onClickGroup(unitId: string, category: ActionItemCategory): void;
};

export function ActionGroupList({
  actionItems,
  onClickGroup,
}: ActionGroupListProps) {
  const groups = useMemo(() => {
    const unitMap: Record<
      string,
      Record<ActionItemCategory, ActionItem[]>
    > = {};

    actionItems.forEach((actionItem) => {
      if (unitMap[actionItem.unitId] === undefined) {
        unitMap[actionItem.unitId] = {
          inspect: [],
          makeReady: [],
          lease: [],
          general: [],
        };
      }

      unitMap[actionItem.unitId][actionItem.category].push(actionItem);
    });

    return Object.keys(unitMap)
      .sort()
      .map((key) =>
        actionCategoryList.map((category) => ({
          id: `${key}-${category}`,
          unitId: key,
          category,
          actionItems: unitMap[key][category],
        }))
      )
      .reduce((acc, cur) => [...acc, ...cur], [])
      .filter((item) => item.actionItems.length > 0);
  }, [actionItems]);

  return (
    <Stack gap="22px" className="max-h-[400px] overflow-auto">
      {groups.map((group) => (
        <ActionGroup
          key={group.id}
          actionItems={group.actionItems}
          category={group.category}
          unitId={group.unitId}
          onClick={() => onClickGroup(group.unitId, group.category)}
        />
      ))}
    </Stack>
  );
}
