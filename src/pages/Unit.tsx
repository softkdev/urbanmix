import { useEffect, useCallback, useState, useMemo, Suspense } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import {
  Typography,
  InputLabel,
  Select,
  MenuItem,
  FormControl,
  Stack,
} from '@mui/material';
import { SelectChangeEvent } from '@mui/material/Select';

import AccordionLeaseLifecycleBar from '@/components/LeaseLifecycleBar/AccordionLeaseLifecycleBar';

import { useUIContext, useLoading } from '@/shared/context/UIContextProvider';
import { useAlert } from '@/contexts/Alert/AlertContext';

import { Unit, Inspection } from '@/shared/interfaces/Project';
import {
  getUnitById,
  saveUnit,
  getInspectionsByUnitId,
  saveInspection,
} from '@/shared/data/data_connector';

import {
  LeaseLifecycle,
  NoticeSubState,
  InspectSubState,
  TurnoverSubState,
  LeaseSubState,
  DoneSubState,
} from '@/shared/enums';
import {
  RowDataType,
  headlessColumn,
  LeaseLifecycleBarConfig,
  SubStateType,
} from '@/components/LeaseLifecycleBar/config';
import {
  useScheduleInspectionRows,
  useScheduleMoveOutRows,
  useSendRenewalOfferRows,
  useConditionReportRows,
  useScheduleTurnoverRows,
} from '@/components/LeaseLifecycleBar/LeaseLifecycleTable/ComponentRows';

import { UnitD3Model } from '@/components/UnitD3Model/UnitD3Model';
import { Loader } from '@/components/Loader/Loader';

const subStateMap = {
  [LeaseLifecycle.NOTICE]: NoticeSubState,
  [LeaseLifecycle.INSPECT]: InspectSubState,
  [LeaseLifecycle.TURNOVER]: TurnoverSubState,
  [LeaseLifecycle.LEASE]: LeaseSubState,
  [LeaseLifecycle.DONE]: [],
};

export const config: LeaseLifecycleBarConfig = {
  columns: [],
  actionColumnIds: [],
  tableMode: 'headless',
  steps: [
    {
      id: LeaseLifecycle.NOTICE,
      subSteps: [
        {
          id: NoticeSubState.SendRenewalOffer,
          columns: [headlessColumn],
          actionColumnIds: [headlessColumn.id],
          tableMode: 'headless',
        },
        {
          id: NoticeSubState.ScheduleMoveOut,
          columns: [headlessColumn],
          actionColumnIds: [headlessColumn.id],
          tableMode: 'headless',
        },
      ],
    },
    {
      id: LeaseLifecycle.INSPECT,
      subSteps: [
        {
          id: InspectSubState.ScheduleInspection,
          columns: [headlessColumn],
          actionColumnIds: [headlessColumn.id],
          tableMode: 'headless',
        },
        {
          id: InspectSubState.ConditionReport,
          columns: [headlessColumn],
          actionColumnIds: [headlessColumn.id],
          tableMode: 'headless',
        },
        {
          id: InspectSubState.AssignGC,
          columns: [headlessColumn],
          actionColumnIds: [headlessColumn.id],
          tableMode: 'headless',
        },
        {
          id: InspectSubState.ScheduleTurnoverStart,
          columns: [headlessColumn],
          actionColumnIds: [headlessColumn.id],
          tableMode: 'headless',
        },
      ],
    },
    {
      id: LeaseLifecycle.TURNOVER,
      subSteps: [
        {
          id: TurnoverSubState.Start,
          columns: [headlessColumn],
          actionColumnIds: [headlessColumn.id],
          tableMode: 'headless',
        },
        {
          id: TurnoverSubState.Complete,
          columns: [headlessColumn],
          actionColumnIds: [headlessColumn.id],
          tableMode: 'headless',
        },
        {
          id: TurnoverSubState.Pay,
          columns: [headlessColumn],
          actionColumnIds: [headlessColumn.id],
          tableMode: 'headless',
        },
        {
          id: TurnoverSubState.CompleteSignOff,
          columns: [headlessColumn],
          actionColumnIds: [headlessColumn.id],
          tableMode: 'headless',
        },
      ],
    },
    {
      id: LeaseLifecycle.LEASE,
      subSteps: [
        {
          id: LeaseSubState.Publish,
          columns: [headlessColumn],
          actionColumnIds: [headlessColumn.id],
          tableMode: 'headless',
        },
        {
          id: LeaseSubState.Show,
          columns: [headlessColumn],
          actionColumnIds: [headlessColumn.id],
          tableMode: 'headless',
        },
        {
          id: LeaseSubState.SignContract,
          columns: [headlessColumn],
          actionColumnIds: [headlessColumn.id],
          tableMode: 'headless',
        },
        {
          id: LeaseSubState.ScheduleMoveIn,
          columns: [headlessColumn],
          actionColumnIds: [headlessColumn.id],
          tableMode: 'headless',
        },
      ],
    },
    {
      id: LeaseLifecycle.DONE,
      subSteps: [],
    },
  ],
};

const UnitPage = () => {
  const { projectId, buildingId, unitId } = useParams<{
    projectId: string;
    buildingId: string;
    unitId: string;
  }>();
  const [searchParams, setSearchParams] = useSearchParams();

  const { setLeaseLifecycle } = useUIContext();
  const { showAlert } = useAlert();
  const { createLoading } = useLoading();

  const [unit, setUnit] = useState<Unit | null>(null);
  const [inspection, setInspection] = useState<Inspection | null>(null);
  const [buildingModelPath, setBuildingModelPath] = useState<string | null>(
    null
  );

  const [expandedStatus, setExpandedStatus] = useState<LeaseLifecycle[]>([]);
  const [subMenu, setSubMenu] = useState<SubStateType | null>(null);

  useEffect(() => {
    const state = searchParams.get('state');
    const sub = searchParams.get('sub');

    if (state) {
      if (
        !Object.values(LeaseLifecycle).find((item: string) => item === state)
      ) {
        return;
      }

      setExpandedStatus((prev) => [
        ...prev.filter((item: string) => item !== state),
        state as LeaseLifecycle,
      ]);
    }

    if (sub) {
      [
        ...Object.values(NoticeSubState),
        ...Object.values(InspectSubState),
        ...Object.values(TurnoverSubState),
        ...Object.values(LeaseSubState),
        ...Object.values(DoneSubState),
      ].forEach((item: string) => {
        if (item === sub) {
          setSubMenu(sub as SubStateType);
        }
      });
    }
  }, [searchParams]);

  const handleChangeUnit = useCallback(
    async (newUnit: Unit) => {
      if (!projectId || !buildingId || !unitId) {
        return;
      }

      let prevState: Unit | null = null;

      setUnit((prev) => {
        prevState = prev;
        return newUnit;
      });

      const loader = createLoading();

      loader.startLoading({ title: 'Saving Unit...' });

      const savedUnitId = await saveUnit(projectId, +buildingId, newUnit);

      loader.stopLoading();
      if (!savedUnitId) {
        setUnit(prevState);
        showAlert('Error at Updating Unit', 'error');
      }
    },
    [buildingId, createLoading, projectId, showAlert, unitId]
  );

  const handleChangeInspection = useCallback(
    async (newInspection: Inspection) => {
      if (!projectId || !unitId) {
        return;
      }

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
    [createLoading, projectId, showAlert, unitId]
  );

  const sendRenewalOfferRows = useSendRenewalOfferRows(unit, handleChangeUnit);
  const scheduleMoveOutRows = useScheduleMoveOutRows(unit, handleChangeUnit);
  const scheduleInspectionRows = useScheduleInspectionRows(
    unit,
    inspection,
    handleChangeUnit,
    handleChangeInspection
  );
  const conditionReportRows = useConditionReportRows(
    subMenu === InspectSubState.ConditionReport,
    unit,
    inspection,
    handleChangeUnit,
    handleChangeInspection
  );
  const scheduleTurnoverRows = useScheduleTurnoverRows(unit, handleChangeUnit);

  const rowsByMenu: Record<SubStateType | LeaseLifecycle, RowDataType[]> =
    useMemo(
      () => ({
        [LeaseLifecycle.NOTICE]: [],
        [NoticeSubState.SendRenewalOffer]: sendRenewalOfferRows,
        [NoticeSubState.ScheduleMoveOut]: scheduleMoveOutRows,
        [LeaseLifecycle.INSPECT]: [],
        [InspectSubState.ScheduleInspection]: scheduleInspectionRows,
        [InspectSubState.ConditionReport]: conditionReportRows,
        [InspectSubState.AssignGC]: [],
        [InspectSubState.ScheduleTurnoverStart]: scheduleTurnoverRows,
        [LeaseLifecycle.TURNOVER]: [],
        [TurnoverSubState.Start]: [],
        [TurnoverSubState.Complete]: [],
        [TurnoverSubState.Pay]: [],
        [TurnoverSubState.CompleteSignOff]: [],
        [LeaseLifecycle.LEASE]: [],
        [LeaseSubState.Publish]: [],
        [LeaseSubState.Show]: [],
        [LeaseSubState.SignContract]: [],
        [LeaseSubState.ScheduleMoveIn]: [],
        [LeaseLifecycle.DONE]: [],
        [DoneSubState.Occupied]: [],
      }),
      [
        conditionReportRows,
        scheduleInspectionRows,
        scheduleMoveOutRows,
        scheduleTurnoverRows,
        sendRenewalOfferRows,
      ]
    );

  useEffect(() => {
    if (projectId && buildingId && unitId) {
      const loader = createLoading();

      loader.startLoading({ title: 'Loading Unit...' });

      getUnitById(projectId, +buildingId, unitId).then((value) => {
        loader.stopLoading();

        if (value) {
          setUnit(value.unit);
          setBuildingModelPath(value.buildingModelPath);
        } else {
          showAlert('Unit not exists!', 'error');
        }
      });

      const loader1 = createLoading();

      loader1.startLoading({ title: 'Loading Inspection...' });

      getInspectionsByUnitId(projectId, unitId).then((value) => {
        loader1.stopLoading();
        setInspection(value);
      });
    } else {
      showAlert(
        'There is something wrong, please check your connectivity!',
        'error'
      );
    }
  }, [projectId, buildingId, showAlert, unitId, createLoading]);

  const handleClickStatus = useCallback(
    (status: LeaseLifecycle) => {
      setSubMenu(null);

      const exists = expandedStatus.find((item) => item === status);

      if (exists) {
        setExpandedStatus((prev) => [
          ...prev.filter((item) => item !== status),
        ]);

        setSearchParams((prev) => {
          prev.delete('state');
          prev.delete('sub');

          return prev;
        });
      } else {
        setExpandedStatus((prev) => [...prev, status]);

        setSearchParams((prev) => {
          prev.set('state', status);
          prev.delete('sub');

          return prev;
        });
      }
    },
    [expandedStatus, setSearchParams]
  );

  const handleClickSubMenu = useCallback(
    (subMenuInput: SubStateType) => {
      if (subMenu === subMenuInput) {
        setSubMenu(null);
        setSearchParams((prev) => {
          prev.delete('sub');

          return prev;
        });
      } else {
        setSubMenu(subMenuInput);
        setSearchParams((prev) => {
          prev.set('sub', subMenuInput);

          return prev;
        });
      }
    },
    [setSearchParams, subMenu]
  );

  const handleChangeCurrentState = (e: SelectChangeEvent) => {
    const value = e.target.value as LeaseLifecycle | null;

    if (value === null || unit === null) {
      return;
    }

    const newUnit = {
      ...unit,
      currentState: value,
    };

    handleChangeUnit(newUnit);
  };

  const handleChangeCurrentSubState = (e: SelectChangeEvent) => {
    const value = e.target.value as
      | NoticeSubState
      | InspectSubState
      | TurnoverSubState
      | LeaseSubState
      | null;

    if (value === null || unit === null) {
      return;
    }

    const newUnit: Unit = {
      ...unit,
      currentSubState: value,
    };

    handleChangeUnit(newUnit);
  };

  useEffect(() => {
    if (unit) {
      setLeaseLifecycle({
        mode: 'component',
        component: (
          <AccordionLeaseLifecycleBar
            config={config}
            rowsByMenu={rowsByMenu}
            expandedStatus={expandedStatus}
            subMenu={subMenu}
            onClickStatus={handleClickStatus}
            onClickSubStatus={handleClickSubMenu}
          />
        ),
      });
    }

    return () => {
      setLeaseLifecycle({ mode: 'standard' });
    };
  }, [
    expandedStatus,
    handleClickStatus,
    handleClickSubMenu,
    rowsByMenu,
    setLeaseLifecycle,
    subMenu,
    unit,
  ]);

  const currentState = unit ? unit.currentState : LeaseLifecycle.NOTICE;
  const subStateList = Object.values(subStateMap[currentState]);

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center border-red-500">
      <div className="absolute left-[460px] flex h-full w-[calc(100%-460px)] items-center justify-center">
        <Suspense fallback={<Loader title="Rendering Unit Modal..." center />}>
          {unit && buildingModelPath ? (
            <UnitD3Model buildingModelPath={buildingModelPath} unit={unit} />
          ) : null}
        </Suspense>
      </div>
      <Stack
        gap="16px"
        alignItems="center"
        justifyContent="flex-start"
        className="absolute right-[20px] top-[20px] rounded-lg bg-[rgba(255,255,255,0.1)] p-[16px]"
      >
        <Typography fontSize="50px" fontWeight={700} color="white">
          {`Unit ${unit ? unit.name || unit.id : '5A'}`}
        </Typography>
        <FormControl fullWidth>
          <InputLabel
            sx={{
              fontSize: '14px',
              fontWeight: 400,
            }}
            id="currentStateSelectLabel"
          >
            Current State
          </InputLabel>

          <Select
            labelId="currentStateSelectLabel"
            variant="outlined"
            className="bg-[rgba(255,255,255,0.2)] text-white"
            size="small"
            value={currentState}
            onChange={handleChangeCurrentState}
          >
            {Object.keys(LeaseLifecycle).map((item) => (
              <MenuItem value={item} key={item}>
                {item}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        {subStateList.length > 0 && (
          <FormControl fullWidth>
            <InputLabel
              sx={{
                fontSize: '14px',
                fontWeight: 400,
              }}
              id="currentStateSelectLabel"
            >
              Current SubState
            </InputLabel>
            <Select
              labelId="currentStateSelectLabel"
              variant="outlined"
              className="bg-[rgba(255,255,255,0.2)] text-white"
              size="small"
              value={
                unit?.currentSubState
                  ? unit?.currentSubState
                  : (Object.values(subStateMap[currentState])[0] as string)
              }
              onChange={handleChangeCurrentSubState}
            >
              {subStateList.map((item: string) => (
                <MenuItem value={item} key={item}>
                  {item}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )}
      </Stack>
    </div>
  );
};

export default UnitPage;
