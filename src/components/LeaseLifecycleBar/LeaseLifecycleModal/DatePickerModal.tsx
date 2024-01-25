import { useState } from 'react';
import { LeaseLifecycle } from '@/shared/enums';
import { SubStateType } from '@/components/LeaseLifecycleBar/config';

import { Calendar } from '@/components/shared/Calendar/Calendar';
import { ConfirmButtons } from '@/components/shared/ConfirmButtons/ConfirmButtons';

import { LeaseLifecycleModalContainer } from './LeaseLifecycleModalContainer';

export type DatePickerModalProps = {
  state: LeaseLifecycle;
  subState: SubStateType;
  unitName: string;
  open: boolean;
  anchorEl: HTMLElement | null;
  onClose(): void;
  onPickDate(date: Date): void;
};

export function DatePickerModal({
  state,
  subState,
  unitName,
  open,
  anchorEl,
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
      subState={subState}
      unitName={unitName}
      open={open}
      anchorEl={anchorEl}
      onClose={onClose}
    >
      <Calendar value={value} onChange={setValue} />

      <ConfirmButtons
        confirm={{
          label: 'Choose',
          onClick: handlePickDate,
          disabled: value === null,
        }}
        cancel={{
          label: 'Cancel',
          onClick: onClose,
        }}
      />
    </LeaseLifecycleModalContainer>
  );
}
