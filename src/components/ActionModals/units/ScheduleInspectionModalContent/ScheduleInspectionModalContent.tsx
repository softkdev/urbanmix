import { useState } from 'react';
import { Stack, Typography } from '@mui/material';

import { ActionItem, ScheduleActionPayload } from '@/shared/interfaces/Project';
import { convertPseudoDateToRealDate } from '@/helpers/common';

import { Calendar } from '@/components/shared/Calendar/Calendar';
import { ConfirmButtons } from '@/components/shared/ConfirmButtons/ConfirmButtons';

import { ModalContent } from '../../containers/ModalContent';

export type ScheduleInspectionModalContentProps = {
  action: ActionItem;
  payload: ScheduleActionPayload;
  onCancelAction: (ids: string[]) => void;
  onApproveAction: (val: ScheduleActionPayload) => void;
  onChangeModalOpen: (val: boolean) => void;
};

export function ScheduleInspectionModalContent({
  action,
  payload,
  onCancelAction,
  onApproveAction,
  onChangeModalOpen,
}: ScheduleInspectionModalContentProps) {
  const [date, setDate] = useState<Date>(
    convertPseudoDateToRealDate(payload.date) || new Date()
  );

  const handleChangeDate = (value: Date | null) => {
    const today = new Date();

    if (
      !value ||
      new Date(value.toDateString()) <= new Date(today.toDateString())
    ) {
      setDate(new Date());
    } else {
      setDate(value);
    }
  };

  const handleCancelAction = () => {
    onCancelAction(payload.relatedActionIds);
  };

  const handleSchedule = () => {
    onApproveAction({
      ...payload,
      date,
    });
  };

  const headerTitle = payload.isReinspection
    ? `Schedule ${
        action.category === 'inspect' ? 'Reinspection' : 'Make Ready'
      }`
    : `Schedule ${action.category === 'inspect' ? 'Inspection' : 'Make Ready'}`;

  return (
    <ModalContent
      actionCategory={action.category}
      onChangeModalOpen={onChangeModalOpen}
      headerTitle={headerTitle}
      actionComponent={
        <ConfirmButtons
          confirm={{
            label: 'Schedule',
            disabled: action.status !== 'active',
            onClick: handleSchedule,
          }}
          cancel={{
            label: 'Skip Task',
            disabled: action.status !== 'active',
            onClick: handleCancelAction,
          }}
        />
      }
    >
      <Stack direction="column" gap="12px">
        <Typography
          variant="caption"
          className="!font-thin text-stone-200 text-opacity-80"
        >
          Choose a date:
        </Typography>

        <Calendar value={date} onChange={handleChangeDate} />
      </Stack>
    </ModalContent>
  );
}
