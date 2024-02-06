import { useState } from 'react';
import { Typography, Stack } from '@mui/material';

import { LeaseLifecycle } from '@/shared/enums';
import { SubStateType } from '@/components/LeaseLifecycleBar/config';

import { Calendar } from '@/components/shared/Calendar/Calendar';
import { ConfirmButtons } from '@/components/shared/ConfirmButtons/ConfirmButtons';

import { LeaseLifecycleModalContainer } from './LeaseLifecycleModalContainer';

export type DatePickerModalProps = {
  state: LeaseLifecycle;
  subState: SubStateType;
  open: boolean;
  anchorPosition: { left: number; top: number };
  onClose(): void;
  onPickDate(date: Date): void;
};

export function DatePickerModal({
  state,
  subState,
  open,
  anchorPosition,
  onClose,
  onPickDate,
}: DatePickerModalProps) {
  const [value, setValue] = useState<Date | null>(new Date());

  const handlePickDate = () => {
    if (value) {
      onPickDate(value);
      onClose();
    }
  };

  return (
    <LeaseLifecycleModalContainer
      state={state}
      open={open}
      anchorPosition={anchorPosition}
      onClose={onClose}
      headComponent={
        <Stack gap="18px">
          <Typography variant="h4" className="uppercase text-white">
            {subState}
          </Typography>
          <Typography variant="caption" className="text-white">
            Pick a date:
          </Typography>
        </Stack>
      }
      actionComponent={
        <ConfirmButtons
          confirm={{
            label: 'Schedule',
            onClick: handlePickDate,
            disabled: value === null,
          }}
          cancel={{
            label: 'Cancel',
            onClick: onClose,
          }}
        />
      }
    >
      <div className="-m-[20px]">
        <Calendar value={value} onChange={setValue} />
      </div>
    </LeaseLifecycleModalContainer>
  );
}
