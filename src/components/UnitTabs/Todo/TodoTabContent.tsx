import { useState } from 'react';

import { Stack, Button, Modal, Box } from '@mui/material';

import { ActionItem } from '@/shared/interfaces/Project';

import { createActionItem } from '@/helpers/actions';

import { MarkAsOccupiedModalContent } from '../MarkAsOccupiedModalContent';
import { CustomActionGenerationModalContent } from '../CustomActionGenerationModalContent';
import { CompletedAccordion } from './CompletedAccordion';
import { ActionGroupList } from './ActionGroupList';

const today = new Date();

export type TodoTabContentProps = {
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

export function TodoTabContent({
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
}: TodoTabContentProps) {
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

  return (
    <Stack gap="16px" className="h-full w-[640px]">
      <Stack
        direction="row"
        alignItems="center"
        gap="16px"
        className="z-20 w-[900px]"
      >
        <Button
          variant="outlined"
          size="small"
          className="hidden px-8 py-0"
          onClick={onClickNewInspection}
        >
          Start Inspection
        </Button>
        <Button
          variant="outlined"
          size="small"
          className="hidden px-8 py-0"
          onClick={onClickNewMakeReady}
        >
          Start Make Ready
        </Button>
        <Button
          variant="outlined"
          size="small"
          className="hidden px-8 py-0"
          onClick={onClickNewLease}
        >
          Start Lease
        </Button>
        <Button
          variant="outlined"
          size="small"
          className="hidden px-8 py-0"
          onClick={handleClickMarkAsOccupied}
        >
          Mark as Occupied
        </Button>
        <Button
          variant="outlined"
          size="small"
          className="!border-white px-8 py-0 !text-white"
          onClick={handleClickAddCustomAction}
        >
          + Add Custom Task
        </Button>
      </Stack>

      <Stack className="h-full overflow-auto pr-[8px]" gap="16px">
        <ActionGroupList
          actionItems={actions.filter((action) => action.status === 'active')}
          onClickActionItem={onClickActionItem}
        />
        <CompletedAccordion
          actions={actions.filter((action) => action.status !== 'active')}
          onClickActionItem={onClickActionItem}
        />
      </Stack>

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
