import { useState } from 'react';
import { Stack, Button, Typography, Avatar } from '@mui/material';

import { InspectSubState, LeaseLifecycle } from '@/shared/enums';
import { ConditionReportItem, Unit } from '@/shared/interfaces/Project';

import { User } from '@/components/shared/Icons/User';

import { Calendar } from '@/components/shared/Calendar/Calendar';
import { ConfirmButtons } from '@/components/shared/ConfirmButtons/ConfirmButtons';

import { LeaseLifecycleModalContainer } from './LeaseLifecycleModalContainer';
import { colorsByLeaseLifecycle } from '../LeaseStatusItem';

const BedRoomItems = [
  'Floor',
  'Walls',
  'Ceiling',
  'Windows',
  'Doors',
  'Closets and storage',
  'Electrical',
  'Smoke Detectors',
];
const StudioRoomItems = [
  'Floor',
  'Walls',
  'Ceiling',
  'Windows',
  'Doors',
  'Closets and storage',
  'Electrical',
  'Smoke Detectors',
  'Cabinets and counter',
  'Hot water heater',
  'Appliances',
  'HVAC',
  'Washing Machine',
  'Dryer',
  'Intercom / Doorbell',
  'Balcony / Deck / Patio',
];
const BathRoomItems = [
  'Floor',
  'Walls',
  'Ceiling',
  'Windows',
  'Doors',
  'Electrical',
  'Smoke Detectors',
  'Cabinets and counter',
  'Bathtub',
  'Hot water heater',
];
const Kitchen = [
  'Floor',
  'Walls',
  'Ceiling',
  'Windows',
  'Doors',
  'Electrical',
  'Smoke Detectors',
  'Cabinets and counter',
  'Hot water heater',
  'Appliances',
];
const LivingRoom = [
  'Floor',
  'Walls',
  'Ceiling',
  'Windows',
  'Doors',
  'Electrical',
  'Smoke Detectors',
  'Closets and storage',
  'HVAC',
  'Washing Machine',
  'Dryer',
  'Intercom/Doorbell',
  'Balcony/Deck/Patio',
];

export function getConditionReportItemTemplate(
  bedrooms: number
): ConditionReportItem[] {
  if (bedrooms === 0) {
    return [
      ...StudioRoomItems.map((name) => ({
        name,
        roomType: 'Studio',
        condition: false,
        amount: 0,
        quality: 0,
        notes: [],
        images: [],
      })),
      ...BathRoomItems.map((name) => ({
        name,
        roomType: 'Bath Room',
        condition: false,
        amount: 0,
        quality: 0,
        notes: [],
        images: [],
      })),
    ];
  }

  return [
    ...BedRoomItems.map((name) => ({
      name,
      roomType: 'Bed Room',
      condition: false,
      amount: 0,
      quality: 0,
      notes: [],
      images: [],
    })),
    ...BathRoomItems.map((name) => ({
      name,
      roomType: 'Bath Room',
      condition: false,
      amount: 0,
      quality: 0,
      notes: [],
      images: [],
    })),
    ...Kitchen.map((name) => ({
      name,
      roomType: 'Kitchen',
      condition: false,
      amount: 0,
      quality: 0,
      notes: [],
      images: [],
    })),
    ...LivingRoom.map((name) => ({
      name,
      roomType: 'Living Room',
      condition: false,
      amount: 0,
      quality: 0,
      notes: [],
      images: [],
    })),
  ];
}

export type ScheduleInspectionModalProps = {
  unit: Unit;
  open: boolean;
  anchorEl: HTMLElement | null;
  onClose(): void;
  onPickInspection({
    scheduledDate,
    template,
  }: {
    scheduledDate: Date;
    template: ConditionReportItem[];
  }): void;
};

export function ScheduleInspectionModal({
  unit,
  open,
  anchorEl,
  onClose,
  onPickInspection,
}: ScheduleInspectionModalProps) {
  const [value, setValue] = useState<Date | null>(new Date());
  const [template, setTemplate] = useState<ConditionReportItem[] | null>(null);

  const handlePickInspection = () => {
    if (value && template) {
      onPickInspection({
        scheduledDate: value,
        template,
      });
      onClose();
    }
  };

  const handleFillTemplate = () => {
    setTemplate(getConditionReportItemTemplate(unit.numBedrooms));
  };

  return (
    <LeaseLifecycleModalContainer
      state={LeaseLifecycle.INSPECT}
      subState={InspectSubState.ScheduleInspection}
      unitName={unit.name || ''}
      open={open}
      anchorEl={anchorEl}
      onClose={onClose}
    >
      <Calendar value={value} onChange={setValue} />

      <Typography variant="h5" color="text.white" className="text-center">
        To create an Inspection form you can
      </Typography>

      <Stack
        direction="row"
        justifyContent="space-around"
        alignItems="center"
        gap="16px"
      >
        <Button
          variant="contained"
          color="secondary"
          className=" bg-[rgba(245,40,169,0.60)]"
          fullWidth
          disabled
        >
          Upload file
        </Button>
        <Button
          variant="contained"
          color="secondary"
          className=" bg-[rgba(245,40,169,0.60)]"
          fullWidth
          onClick={handleFillTemplate}
        >
          Use template
        </Button>
      </Stack>

      <Stack>
        <Typography variant="caption2" className="text-center text-[#F4F5FB]">
          Great,
        </Typography>
        <Typography variant="caption2" className="text-center text-[#F4F5FB]">
          Now all you have to do is
        </Typography>
      </Stack>

      <Typography variant="h5" color="text.white" className="text-center">
        Assign Inspector
      </Typography>

      <Avatar
        sx={{
          width: '50px',
          height: '50px',
          background: colorsByLeaseLifecycle[LeaseLifecycle.INSPECT],
          margin: '0 auto',
        }}
      >
        <User sx={{ fontSize: 24 }} viewBox="0 0 32 32" />
      </Avatar>

      <ConfirmButtons
        confirm={{
          label: 'Choose',
          onClick: handlePickInspection,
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
