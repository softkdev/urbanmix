import {
  useState,
  useEffect,
  useCallback,
  SyntheticEvent,
  MouseEventHandler,
  useLayoutEffect,
  useRef,
} from 'react';
import { useSearchParams } from 'react-router-dom';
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
import { bgColorsEndByLeaseLifeycycle } from '../LeaseStatusItem';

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
        name,
        roomType: 'Studio',
        condition: null,
        amount: 0,
        quality: 0,
        images: [],
        group: '',
      })),
      ...BathRoomItems.map((name) => {
        const arr: ConditionReportItem[] = [];

        for (let i = 0; i < bathrooms; i += 1) {
          arr.push({
            name,
            roomType: `Bathroom #${i + 1}`,
            condition: null,
            amount: 0,
            quality: 0,
            images: [],
            group: '',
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
          name,
          roomType: `Bedroom #${i + 1}`,
          condition: null,
          amount: 0,
          quality: 0,
          images: [],
          group: '',
        });
      }

      return arr;
    }).reduce((acc, arr) => [...acc, ...arr], []),
    ...BathRoomItems.map((name) => {
      const arr: ConditionReportItem[] = [];

      for (let i = 0; i < bathrooms; i += 1) {
        arr.push({
          name,
          roomType: `Bathroom #${i + 1}`,
          condition: null,
          amount: 0,
          quality: 0,
          images: [],
          group: '',
        });
      }

      return arr;
    }).reduce((acc, arr) => [...acc, ...arr], []),
    ...Kitchen.map((name) => ({
      name,
      roomType: 'Kitchen',
      condition: null,
      amount: 0,
      quality: 0,
      images: [],
      group: '',
    })),
    ...LivingRoom.map((name) => ({
      name,
      roomType: 'Living Room',
      condition: null,
      amount: 0,
      quality: 0,
      images: [],
      group: '',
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
  const [searchParams] = useSearchParams();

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
  // const [closedModal, setClosedModal] = useState(false);
  const [inspection, setInspection] = useState<Inspection | null>(null);

  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (searchParams.get('sub') === InspectSubState.ScheduleInspection) {
      const loader = createLoading();

      loader.startLoading({ title: 'Loading Inspection...' });

      getInspectionsByUnitId(projectId, unit.id).then((value) => {
        loader.stopLoading();
        if (value.length > 0) {
          setInspection(value[0]);
          setInspector(value[0]?.inspectorId || null);
        }
      });
    }
  }, [createLoading, projectId, unit.id, searchParams]);

  useLayoutEffect(() => {
    if (ref.current) {
      const rect = ref.current.getBoundingClientRect();

      setAnchorPosition({
        left: rect.left,
        top: rect.top,
      });
    }
  }, []);

  const handleChangeInspection = useCallback(
    async (newInspection: Inspection) => {
      let prevState: Inspection | null = null;

      setInspection((prev) => {
        prevState = prev;
        return newInspection;
      });

      const loader = createLoading();

      loader.startLoading({ title: 'Saving Inspection...' });

      const saveInspectionId = await saveInspection(
        projectId,
        unit.id,
        newInspection
      );

      loader.stopLoading();

      if (!saveInspectionId) {
        setInspection(prevState);
        showAlert('Error at Updating Inspection', 'error');
      }
    },
    [createLoading, projectId, showAlert, unit.id]
  );

  const handleOpenCalendar: MouseEventHandler<HTMLButtonElement> = () => {
    setAnchorOpen(true);
  };

  const handleClose = () => {
    setAnchorOpen(false);
  };

  // const handleCloseOpenedModal = () => {
  //   setClosedModal(true);
  // };

  const handlePickInspection = () => {
    if (scheduledDate && inspector) {
      handleChangeInspection({
        id: inspection ? inspection.id : uuidv4(),
        unitId: unit.id,
        buildingId: 1,
        scheduledDate,
        actualDate: null,
        inspectorId: inspector,
        status: InspectionStatus.Scheduled,
        createDate: new Date(),
        updateDate: new Date(),
        conditionReport: getConditionReportItemTemplate(
          unit.numBedrooms,
          unit.numBathrooms
        ),
        notes: '',
      });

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

  const openedModal = Boolean(
    inspection &&
      inspection.scheduledDate &&
      inspection.status !== InspectionStatus.RequireReinspection
  );

  // const rgb = hexToRgb(colorsByLeaseLifecycle[LeaseLifecycle.INSPECT]);
  // const borderColor = rgb
  //   ? `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.4)`
  //   : 'transparent';

  return (
    <>
      {openedModal || anchorOpen ? (
        <div
          className="absolute -mx-[220px] h-[20px] w-[300px]"
          style={{
            backgroundColor:
              bgColorsEndByLeaseLifeycycle[LeaseLifecycle.INSPECT],
          }}
        />
      ) : null}

      <Button
        ref={ref}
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
      {/* 
      {!closedModal && openedModal ? (
        <Stack
          className="fixed m-[3px] min-w-[287px] translate-x-[60px] !rounded-[15px] bg-black"
          sx={{
            border: `5px solid ${borderColor}!important`,
          }}
        >
          <Stack
            className="rounded-[8px] p-[21px]"
            sx={{
              backgroundImage: `linear-gradient(180deg, ${
                colorsByLeaseLifecycle[LeaseLifecycle.INSPECT]
              } 0%, rgba(73, 79, 111, 0.00) 100%)`,
            }}
          >
            <Stack gap="18px" className="w-[270px]">
              <Typography variant="h4" className="uppercase text-white">
                {InspectSubState.ScheduleInspection}
              </Typography>
              <Typography variant="caption" className="text-white">
                {`Inspection for unit ${unit.id} is scheduled for ${dayjs(
                  convertPseudoDateToRealDate(inspection?.scheduledDate)
                ).format('LLLL')}`}
              </Typography>
            </Stack>
          </Stack>
          <Stack alignItems="center" className="w-full p-[21px]">
            <Button
              variant="contained"
              onClick={handleCloseOpenedModal}
              color="primary"
            >
              Done
            </Button>
          </Stack>
        </Stack>
      ) : null} */}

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
