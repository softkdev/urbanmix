import { useCallback, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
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
  onClickActionItem(id: string): void;
};

export function ActionGroupList({
  actionItems,
  onClickActionItem,
}: ActionGroupListProps) {
  const navigate = useNavigate();
  const { projectId, buildingId, unitId, category } = useParams<{
    category: ActionItemCategory;
    projectId: string;
    buildingId: string;
    unitId: string;
  }>();

  const handleChangeExpanded = useCallback(
    (newCategory: ActionItemCategory, expanded: boolean) => {
      if (
        projectId === undefined ||
        buildingId === undefined ||
        unitId === undefined
      ) {
        return;
      }

      if (expanded) {
        navigate(
          `/projects/${projectId}/${buildingId}/units/${unitId}/group/${newCategory}`
        );
      } else {
        navigate(`/projects/${projectId}/${buildingId}/units/${unitId}`);
      }
    },
    [buildingId, navigate, projectId, unitId]
  );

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
        actionCategoryList.map((categoryItem) => ({
          id: `${key}-${categoryItem}`,
          unitId: key,
          category: categoryItem,
          actionItems: unitMap[key][categoryItem],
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
          expanded={group.category === category}
          onChangeExpanded={handleChangeExpanded}
          onClickActionItem={onClickActionItem}
        />
      ))}
    </Stack>
  );
}
