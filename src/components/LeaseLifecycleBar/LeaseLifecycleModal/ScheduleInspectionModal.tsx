import { useState, SyntheticEvent } from 'react';
import { Stack, Typography } from '@mui/material';
import { v4 as uuidv4 } from 'uuid';

import { InspectSubState, LeaseLifecycle } from '@/shared/enums';
import {
  ConditionReportItem,
  Unit,
  Inspection,
} from '@/shared/interfaces/Project';

import { Autocomplete } from '@/components/shared/Autocomplete/Autocomplete';
import { Calendar } from '@/components/shared/Calendar/Calendar';
import { ConfirmButtons } from '@/components/shared/ConfirmButtons/ConfirmButtons';

import { LeaseLifecycleModalContainer } from './LeaseLifecycleModalContainer';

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
  bedrooms: number,
  bathrooms: number
): ConditionReportItem[] {
  if (bedrooms === 0) {
    return [
      ...StudioRoomItems.map((name) => ({
        id: uuidv4(),
        name,
        roomType: 'Studio',
        condition: false,
        amount: 0,
        quality: 0,
        notes: [],
      })),
      ...BathRoomItems.map((name) => {
        const arr: ConditionReportItem[] = [];

        for (let i = 0; i < bathrooms; i += 1) {
          arr.push({
            id: uuidv4(),
            name,
            roomType: 'Bath Room',
            condition: false,
            amount: 0,
            quality: 0,
            notes: [],
          });
        }

        return arr;
      }).reduce((acc, arr) => [...acc, ...arr], []),
    ];
  }

  return [
    ...BedRoomItems.map((name) => {
      const arr: ConditionReportItem[] = [];

      for (let i = 0; i < bedrooms; i += 1) {
        arr.push({
          id: uuidv4(),
          name,
          roomType: 'Bed Room',
          condition: false,
          amount: 0,
          quality: 0,
          notes: [],
        });
      }

      return arr;
    }).reduce((acc, arr) => [...acc, ...arr], []),
    ...BathRoomItems.map((name) => {
      const arr: ConditionReportItem[] = [];

      for (let i = 0; i < bathrooms; i += 1) {
        arr.push({
          id: uuidv4(),
          name,
          roomType: 'Bath Room',
          condition: false,
          amount: 0,
          quality: 0,
          notes: [],
        });
      }

      return arr;
    }).reduce((acc, arr) => [...acc, ...arr], []),
    ...Kitchen.map((name) => ({
      id: uuidv4(),
      name,
      roomType: 'Kitchen',
      condition: false,
      amount: 0,
      quality: 0,
      notes: [],
    })),
    ...LivingRoom.map((name) => ({
      id: uuidv4(),
      name,
      roomType: 'Living Room',
      condition: false,
      amount: 0,
      quality: 0,
      notes: [],
    })),
  ];
}

const mockInspectors = [
  'Mark Newman',
  'Michell Stern',
  'Mike Gibbons',
  'Molly Carrol',
];

export type ScheduleInspectionModalProps = {
  unit: Unit;
  inspection: Inspection | null;
  open: boolean;
  anchorPosition: { left: number; top: number };
  onClose(): void;
  onPickInspection({
    scheduledDate,
    template,
    inspectorId,
  }: {
    scheduledDate: Date;
    template: ConditionReportItem[];
    inspectorId: string;
  }): void;
};

export function ScheduleInspectionModal({
  unit,
  inspection,
  open,
  anchorPosition,
  onClose,
  onPickInspection,
}: ScheduleInspectionModalProps) {
  const [scheduledDate, setScheduledDate] = useState<Date | null>(new Date());
  const [inspector, setInspector] = useState<string | null>(
    inspection ? inspection.inspectorId : null
  );
  const [inputValue, setInputValue] = useState('');

  const handlePickInspection = () => {
    if (scheduledDate && inspector) {
      onPickInspection({
        scheduledDate,
        template: getConditionReportItemTemplate(
          unit.numBedrooms,
          unit.numBathrooms
        ),
        inspectorId: inspector,
      });
      onClose();
    }
  };

  const handleChangeInspection = (
    _event: SyntheticEvent<Element, Event>,
    value: string | null
  ) => {
    setInspector(value);
  };

  const handleChangeFilter = (
    _event: SyntheticEvent<Element, Event>,
    newInputValue: string
  ) => {
    setInputValue(newInputValue);
  };

  return (
    <LeaseLifecycleModalContainer
      state={LeaseLifecycle.INSPECT}
      open={open}
      anchorPosition={anchorPosition}
      onClose={onClose}
      headComponent={
        <Stack gap="18px">
          <Typography variant="h4" className="uppercase text-white">
            {InspectSubState.ScheduleInspection}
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
            onClick: handlePickInspection,
            disabled: inspector === null || scheduledDate === null,
          }}
          cancel={{
            label: 'Cancel',
            onClick: onClose,
          }}
        />
      }
    >
      <div className="-m-[20px]">
        <Calendar value={scheduledDate} onChange={setScheduledDate} />
      </div>

      <Stack gap="8px" alignItems="flex-start">
        <Typography variant="caption2" className="text-center text-[#F4F5FB]">
          Assign inspector:
        </Typography>
        <Autocomplete
          value={inspector}
          onChange={handleChangeInspection}
          inputValue={inputValue}
          onInputChange={handleChangeFilter}
          options={mockInspectors}
          fullWidth
        />
      </Stack>
    </LeaseLifecycleModalContainer>
  );
}
