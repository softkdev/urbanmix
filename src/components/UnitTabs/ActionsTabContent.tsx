import { useMemo, useState } from 'react';

import { Stack, Typography, Button, Modal, Box } from '@mui/material';

import { ActionItem } from '@/shared/interfaces/Project';

import { convertPseudoDateToRealDate } from '@/helpers/common';
import { createActionItem } from '@/helpers/actions';

import ActionInfoRow from '../Highlights/ActionOverview/ActionInfoRow';
import { HighlightCard } from '../Highlights/HighlightCard';
import { FilterSelect } from '../shared/Selects/FilterSelect';
import { MarkAsOccupiedModalContent } from './MarkAsOccupiedModalContent';
import { CustomActionGenerationModalContent } from './CustomActionGenerationModalContent';

const today = new Date();

export type ActionsTabContentProps = {
  projectId: string | undefined;
  buildingId: string | undefined;
  unitId: string | undefined;
  actions: ActionItem[];
  onClickActionItem(id: string): void;
  onClickNewInspection(): void;
  onClickNewMakeReady(): void;
  onClickNewLease(): void;
  onMarkAsOccupied(data?: { scheduledDate: Date; rent: number }): void;
  onSaveAction(actionItem: ActionItem, payload?: unknown): void;
};

export function ActionsTabContent({
  projectId,
  buildingId,
  unitId,
  actions,
  onClickNewInspection,
  onClickActionItem,
  onClickNewMakeReady,
  onClickNewLease,
  onMarkAsOccupied,
  onSaveAction,
}: ActionsTabContentProps) {
  const [openedModal, setOpenedModal] = useState<
    'mark-as-occupied' | 'custom-action-generation' | null
  >(null);

  const handleClickMarkAsOccupied = () => {
    setOpenedModal('mark-as-occupied');
  };

  const handleCloseModal = () => {
    setOpenedModal(null);
  };

  const handleClickAddCustomAction = () => {
    setOpenedModal('custom-action-generation');
  };

  const handleSubmit = (scheduledDate: Date, rent: number) => {
    onMarkAsOccupied({ scheduledDate, rent });
  };

  const handleSkip = () => {
    onMarkAsOccupied();
  };

  const handleGenerateNewActionItem = (
    title: string,
    description: string,
    dueDate: Date
  ) => {
    if (projectId && buildingId && unitId) {
      const actionItem = createActionItem({
        projectId,
        buildingId: +buildingId,
        unitId,
        title,
        description,
        severtity: 'regular',
        dueDate,
        startDate: today,
        reminderFrequency: 1,
        status: 'active',
        category: 'general',
      });
      onSaveAction(actionItem, {});
    }
  };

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
        category: action.category,
        actionInfo: action.title,
        overdue: today > (convertPseudoDateToRealDate(action.dueDate) || today),
        dueDate: convertPseudoDateToRealDate(action.dueDate),
        completed: action.status === 'done' || action.status === 'ignored',
      })),
    [actions]
  );

  return (
    <Stack gap="16px" className="h-full w-[430px]">
      <Stack
        direction="row"
        alignItems="center"
        gap="16px"
        className="z-20 w-[900px]"
      >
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
        <Button
          variant="outlined"
          size="small"
          className="px-8 py-0"
          onClick={onClickNewLease}
        >
          Start Lease
        </Button>
        <Button
          variant="outlined"
          size="small"
          className="px-8 py-0"
          onClick={handleClickMarkAsOccupied}
        >
          Mark as Occupied
        </Button>
        <Button
          variant="outlined"
          size="small"
          className="px-8 py-0"
          onClick={handleClickAddCustomAction}
        >
          +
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
      <Modal open={!!openedModal} onClose={handleCloseModal}>
        <Box
          component="div"
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-[10px] border border-stone-200 border-opacity-[0.15] shadow outline-none"
        >
          {openedModal === 'mark-as-occupied' && (
            <MarkAsOccupiedModalContent
              onSubmit={handleSubmit}
              onSkip={handleSkip}
              onClose={handleCloseModal}
            />
          )}
          {openedModal === 'custom-action-generation' && (
            <CustomActionGenerationModalContent
              onGenerate={handleGenerateNewActionItem}
              onClose={handleCloseModal}
            />
          )}
        </Box>
      </Modal>
    </Stack>
  );
}
