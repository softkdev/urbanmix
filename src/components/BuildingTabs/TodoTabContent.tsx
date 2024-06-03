import { useCallback, useState, useMemo } from 'react';
import { useNavigate } from 'react-router';
import { Stack } from '@mui/material';

import { ActionItem } from '@/shared/interfaces/Project';
import { convertPseudoDateToRealDate } from '@/helpers/common';

import { ActionRequiredAccordion } from '../UnitTabs/Todo/ActionRequiredAccordion';
import { CompletedAccordion } from '../UnitTabs/Todo/CompletedAccordion';
import { Select } from '../shared/Selects/Select';

const oneDayGap = 1 * 24 * 60 * 60 * 1000;

const priorityItems = [
  { label: 'Overdue', value: 'overdue' },
  { label: 'Due now', value: 'duenow' },
];

const statusItems = [
  { label: 'Active', value: 'active' },
  { label: 'Done', value: 'done' },
  { label: 'Future', value: 'future' },
  { label: 'Ignored', value: 'ignored' },
];

type TodoTabContentProps = {
  actionItems: ActionItem[];
};

export function TodoTabContent({ actionItems }: TodoTabContentProps) {
  const navigate = useNavigate();
  const [priorityFilter, setPriorityFilter] = useState<string>();
  const [unitFilter, setUnitFilter] = useState<string>();
  const [statusFilter, setStatusFilter] = useState<string>();

  const handleClickRow = useCallback(
    (id: string) => {
      const action = actionItems.find((item) => item.id === id);

      if (action) {
        navigate(
          `/projects/${action.projectId}/${action.buildingId}/units/${action.unitId}`
        );
      }
    },
    [actionItems, navigate]
  );

  const unitItems = useMemo(() => {
    const unitIdsObj: Record<string, string> = {};

    actionItems.forEach((actionitem) => {
      unitIdsObj[actionitem.unitId] = actionitem.unitId;
    });

    return Object.keys(unitIdsObj)
      .sort()
      .map((item) => ({ label: item, value: item }));
  }, [actionItems]);

  const filteredActionItems = useMemo(() => {
    return actionItems
      .filter((actionItem) => {
        const dueDate = convertPseudoDateToRealDate(actionItem.dueDate);

        let priority: number = 2;

        if (dueDate) {
          const adayAgo = new Date(dueDate.getTime() - oneDayGap);
          const adayLater = new Date(dueDate.getTime() + oneDayGap);
          const now = new Date();

          priority = now > adayLater ? 0 : priority;
          priority = now > adayAgo && now < adayLater ? 2 : priority;
        }

        return (
          !priorityFilter ||
          (priorityFilter === 'overdue' && priority === 0) ||
          (priorityFilter === 'duenow' && priority === 1)
        );
      })
      .filter((actionItem) => !unitFilter || actionItem.unitId === unitFilter)
      .filter(
        (actionItem) => !statusFilter || actionItem.status === statusFilter
      );
  }, [actionItems, priorityFilter, statusFilter, unitFilter]);

  return (
    <Stack className="h-full w-[714px] overflow-auto pr-[8px]" gap="16px">
      <Stack direction="row" alignItems="center" gap="26px">
        <Select
          label="Priority"
          items={priorityItems}
          selected={priorityFilter}
          onSelect={setPriorityFilter}
        />
        <Select
          label="Unit"
          items={unitItems}
          selected={unitFilter}
          onSelect={setUnitFilter}
        />
        <Select
          label="Status"
          items={statusItems}
          selected={statusFilter}
          onSelect={setStatusFilter}
        />
      </Stack>

      <ActionRequiredAccordion
        isUnit
        actions={filteredActionItems.filter(
          (action) => action.status === 'active'
        )}
        onClickActionItem={handleClickRow}
      />
      <CompletedAccordion
        isUnit
        actions={filteredActionItems.filter(
          (action) => action.status !== 'active'
        )}
        onClickActionItem={handleClickRow}
      />
    </Stack>
  );
}
