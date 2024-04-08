import { useMemo } from 'react';

import { Stack, Typography, Button } from '@mui/material';

import { ActionItem, ActionItemCategory } from '@/shared/interfaces/Project';
import { LeaseLifecycle } from '@/shared/enums';
import { convertPseudoDateToRealDate } from '@/helpers/common';

import ActionInfoRow from '../Highlights/ActionOverview/ActionInfoRow';
import { HighlightCard } from '../Highlights/HighlightCard';
import { FilterSelect } from '../shared/Selects/FilterSelect';
import { colorsByLeaseLifecycle } from '../LeaseLifecycleBar/LeaseStatusItem';

const today = new Date();

export function getActionColorByCategory(category: ActionItemCategory) {
  switch (category) {
    case 'inspect': {
      return colorsByLeaseLifecycle[LeaseLifecycle.INSPECT];
    }
    case 'makeReady': {
      return colorsByLeaseLifecycle[LeaseLifecycle.TURNOVER];
    }
    case 'lease': {
      return colorsByLeaseLifecycle[LeaseLifecycle.LEASE];
    }
    default: {
      return colorsByLeaseLifecycle[LeaseLifecycle.DONE];
    }
  }
}

export type ActionsTabContentProps = {
  actions: ActionItem[];
  onClickActionItem(id: string): void;
  onClickNewInspection(): void;
  onClickNewMakeReady(): void;
};

export function ActionsTabContent({
  actions,
  onClickNewInspection,
  onClickActionItem,
  onClickNewMakeReady,
}: ActionsTabContentProps) {
  const filterItem = useMemo(
    () =>
      ({
        label: 'Status',
        items: {
          comingSoon: 'Coming soon...',
        },
        value: [],
        onChange: () => {},
      }) as {
        label: string;
        items: Record<string, string>;
        value: string[];
        onChange: (value: string[]) => void;
      },
    []
  );

  const actionItems = useMemo(
    () =>
      actions.map((action) => ({
        id: action.id,
        color: getActionColorByCategory(action.category),
        actionInfo: action.title,
        overdue: today > (convertPseudoDateToRealDate(action.dueDate) || today),
        completed: action.status === 'done' || action.status === 'ignored',
      })),
    [actions]
  );

  return (
    <Stack gap="16px" className="h-full w-[430px]">
      <Stack direction="row" alignItems="center" gap="16px">
        <FilterSelect
          key={filterItem.label}
          label={filterItem.label}
          items={filterItem.items}
          selected={filterItem.value}
          onSelect={filterItem.onChange}
        />
        <Button
          variant="outlined"
          size="small"
          className="px-8 py-0"
          onClick={onClickNewInspection}
        >
          Start Inspection
        </Button>
        <Button
          variant="outlined"
          size="small"
          className="px-8 py-0"
          onClick={onClickNewMakeReady}
        >
          Start Make Ready
        </Button>
      </Stack>

      <HighlightCard
        title={
          <Stack direction="row" gap="8px" alignItems="center">
            <Typography
              variant="body2Medium"
              className="font-semibold text-stone-200"
            >
              Action
            </Typography>
            <div className="rounded-sm bg-rose-600 px-3 py-1 text-[10px] text-white">
              {actions.length}
            </div>
          </Stack>
        }
        className="h-[calc(100%-36px)]"
      >
        {actionItems.length > 0 ? (
          <Stack
            gap="18px"
            className="max-h-[calc(100%-32px)] overflow-auto rounded-[10px] bg-white/[0.08] p-16"
          >
            {actionItems.map((action) => (
              <ActionInfoRow
                key={action.id}
                {...action}
                onClick={onClickActionItem}
              />
            ))}
          </Stack>
        ) : null}
      </HighlightCard>
    </Stack>
  );
}
