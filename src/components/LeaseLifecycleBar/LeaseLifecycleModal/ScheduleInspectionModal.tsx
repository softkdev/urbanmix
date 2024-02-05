import {
  useState,
  useEffect,
  useCallback,
  SyntheticEvent,
  MouseEventHandler,
} from 'react';
import { Stack, Typography, Button } from '@mui/material';
import { CalendarMonth } from '@mui/icons-material';
import { v4 as uuidv4 } from 'uuid';
import dayjs from 'dayjs';

import {
  InspectSubState,
  LeaseLifecycle,
  InspectionStatus,
} from '@/shared/enums';
import {
  ConditionReportItem,
  Unit,
  Inspection,
} from '@/shared/interfaces/Project';
import {
  getInspectionsByUnitId,
  saveInspection,
} from '@/shared/data/data_connector';
import { convertPseudoDateToRealDate } from '@/helpers/common';

import { useLoading } from '@/shared/context/UIContextProvider';
import { useAlert } from '@/contexts/Alert/AlertContext';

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
        condition: null,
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
            condition: null,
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
          condition: null,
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
          condition: null,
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
      condition: null,
      amount: 0,
      quality: 0,
      notes: [],
    })),
    ...LivingRoom.map((name) => ({
      id: uuidv4(),
      name,
      roomType: 'Living Room',
      condition: null,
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
  projectId: string;
  unit: Unit;
  onPickInspection(): void;
};

export function ScheduleInspectionModal({
  projectId,
  unit,
  onPickInspection,
}: ScheduleInspectionModalProps) {
  const { createLoading } = useLoading();
  const { showAlert } = useAlert();

  const [scheduledDate, setScheduledDate] = useState<Date | null>(new Date());
  const [inspector, setInspector] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState('');
  const [anchorPosition, setAnchorPosition] = useState<{
    left: number;
    top: number;
  }>({ left: 0, top: 0 });
  const [anchorOpen, setAnchorOpen] = useState(false);

  const [inspection, setInspection] = useState<Inspection | null>(null);

  useEffect(() => {
    const loader = createLoading();

    loader.startLoading({ title: 'Loading Inspection...' });

    getInspectionsByUnitId(projectId, unit.id).then((value) => {
      loader.stopLoading();
      setInspection(value);
      setInspector(value?.inspectorId || null);
    });
  }, [createLoading, projectId, unit.id]);

  const handleChangeInspection = useCallback(
    async (newInspection: Inspection) => {
      let prevState: Inspection | null = null;

      setInspection((prev) => {
        prevState = prev;
        return newInspection;
      });

      const loader = createLoading();

      loader.startLoading({ title: 'Saving Inspection...' });

      const saveInspectionId = await saveInspection(projectId, newInspection);

      loader.stopLoading();

      if (!saveInspectionId) {
        setInspection(prevState);
        showAlert('Error at Updating Inspection', 'error');
      }
    },
    [createLoading, projectId, showAlert]
  );

  const handleOpenCalendar: MouseEventHandler<HTMLButtonElement> = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();

    setAnchorPosition({
      left: rect.left,
      top: rect.top,
    });
    setAnchorOpen(true);
  };

  const handleClose = () => {
    setAnchorPosition({ left: 0, top: 0 });
    setAnchorOpen(false);
  };

  const handlePickInspection = () => {
    if (scheduledDate && inspector) {
      if (inspection) {
        handleChangeInspection({
          ...inspection,
          scheduledDate,
          inspectorId: inspector,
        });
      } else {
        handleChangeInspection({
          id: uuidv4(),
          unitId: unit.id,
          buildingId: 1,
          scheduledDate,
          actualDate: null,
          inspectorId: inspector,
          status: InspectionStatus.Scheduled,
          conditionReport: getConditionReportItemTemplate(
            unit.numBedrooms,
            unit.numBathrooms
          ),
        });
      }

      onPickInspection();
      handleClose();
    }
  };

  const handleChangeInspector = (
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
    <>
      <Button
        variant="text"
        onClick={handleOpenCalendar}
        className="leading[24px] h-[24px] min-w-[0px] rounded-[16px] p-[4px] text-center text-white"
        sx={{
          display: anchorOpen ? 'none' : 'flex',
          width: anchorOpen ? 0 : '100px',
        }}
      >
        {inspection?.scheduledDate ? (
          dayjs(convertPseudoDateToRealDate(inspection?.scheduledDate)).format(
            'MM/DD/YYYY'
          )
        ) : (
          <CalendarMonth />
        )}
      </Button>

      <LeaseLifecycleModalContainer
        state={LeaseLifecycle.INSPECT}
        open={anchorOpen}
        anchorPosition={anchorPosition}
        onClose={handleClose}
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
              onClick: handleClose,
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
            onChange={handleChangeInspector}
            inputValue={inputValue}
            onInputChange={handleChangeFilter}
            options={mockInspectors}
            fullWidth
          />
        </Stack>
      </LeaseLifecycleModalContainer>
    </>
  );
}
