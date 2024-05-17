import { useCallback } from 'react';
import { useNavigate } from 'react-router';
import { Stack } from '@mui/material';

import { ActionItem } from '@/shared/interfaces/Project';

import { ActionRequiredAccordion } from '../UnitTabs/Todo/ActionRequiredAccordion';
import { CompletedAccordion } from '../UnitTabs/Todo/CompletedAccordion';

type TodoTabContentProps = {
  actionItems: ActionItem[];
};

export function TodoTabContent({ actionItems }: TodoTabContentProps) {
  const navigate = useNavigate();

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

  return (
    <Stack className="h-full w-[714px] overflow-auto pr-[8px]" gap="16px">
      <ActionRequiredAccordion
        isUnit
        actions={actionItems.filter((action) => action.status === 'active')}
        onClickActionItem={handleClickRow}
      />
      <CompletedAccordion
        isUnit
        actions={actionItems.filter((action) => action.status !== 'active')}
        onClickActionItem={handleClickRow}
      />
    </Stack>
  );
}
