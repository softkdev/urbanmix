import { ChangeEventHandler, useState } from 'react';
import { Stack, Typography, InputBase } from '@mui/material';

import { ConfirmButtons } from '@/components/shared/ConfirmButtons/ConfirmButtons';
import { Calendar } from '@/components/shared/Calendar/Calendar';

import AppIcon from '@/components/shared/AppIcon/AppIcon';

export type MarkAsOccupiedModalContentProps = {
  onSubmit: (scheduledDate: Date, rent: number) => void;
  onSkip: () => void;
  onChangeModalOpen: (val: boolean) => void;
};

export function MarkAsOccupiedModalContent({
  onSkip,
  onSubmit,
  onChangeModalOpen,
}: MarkAsOccupiedModalContentProps) {
  const [date, setDate] = useState<Date>(new Date());
  const [rent, setRent] = useState<number | null>(null);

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

  const handleChangeRent: ChangeEventHandler<HTMLInputElement> = (e) => {
    setRent(!Number.isNaN(e.currentTarget.value) ? +e.currentTarget.value : 0);
  };

  const handleSubmit = () => {
    if (!date || rent === null) {
      return;
    }

    onSubmit(date, rent);
    onChangeModalOpen(false);
  };

  const handleSkip = () => {
    onSkip();
    onChangeModalOpen(false);
  };

  return (
    <Stack
      gap="24px"
      className="relative rounded-[10px]"
      sx={{
        background: '#0A0E15',
        padding: '32px',
      }}
    >
      <AppIcon
        name="close"
        className="absolute right-16 top-16 cursor-pointer text-stone-300"
        onClick={() => onChangeModalOpen(false)}
      />

      <Typography variant="h4" className="!text-white">
        Mark as Occupied
      </Typography>

      <Stack gap="8px">
        <Typography
          variant="caption"
          className="!font-thin text-stone-200 text-opacity-80"
        >
          Choose a date:
        </Typography>

        <Calendar value={date} onChange={handleChangeDate} />
      </Stack>

      <Stack gap="8px">
        <Typography
          variant="caption"
          className="!font-thin text-stone-200 text-opacity-80"
        >
          Rent:
        </Typography>

        <InputBase
          type="number"
          value={rent}
          onChange={handleChangeRent}
          className="rounded-md border border-white p-4 text-[13px] text-white"
          fullWidth
        />
      </Stack>
      <ConfirmButtons
        confirm={{
          label: 'Submit',
          disabled: Boolean(date === null || rent === null),
          onClick: handleSubmit,
        }}
        cancel={{
          label: 'Skip',
          onClick: handleSkip,
        }}
        justifyContent="flex-start"
        gap="24px"
      />
    </Stack>
  );
}
