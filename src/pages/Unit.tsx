import { useEffect, useCallback, useState, useMemo, Suspense } from 'react';
import { useParams } from 'react-router-dom';
import AccordionLeaseLifecycleBar, {
  SubMenuType,
} from '@/components/LeaseLifecycleBar/AccordionLeaseLifecycleBar';

import { useUIContext } from '@/shared/context/UIContextProvider';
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
} from '@/shared/enums';
import {
  RowDataType,
  headlessColumn,
  LeaseLifecycleBarConfig,
} from '@/components/LeaseLifecycleBar/config';
import {
  useScheduleInspectionRows,
  useScheduleMoveOutRows,
  useSendRenewalOfferRows,
  useScheduleTurnoverRows,
} from '@/components/LeaseLifecycleBar/LeaseLifecycleTable/ComponentRows';

import { UnitD3Model } from '@/components/UnitD3Model/UnitD3Model';
import { Loader } from '@/components/Loader/Loader';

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

  const { setLeaseLifecycle } = useUIContext();
  const { showAlert } = useAlert();

  const [unit, setUnit] = useState<Unit | null>(null);
  const [inspection, setInspection] = useState<Inspection | null>(null);

  const [expandedStatus, setExpandedStatus] = useState<LeaseLifecycle[]>([]);
  const [subMenu, setSubMenu] = useState<SubMenuType>(null);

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

      const savedUnitId = await saveUnit(projectId, +buildingId, newUnit);

      if (!savedUnitId) {
        setUnit(prevState);
        showAlert('Error at Updating Unit', 'error');
      }
    },
    [buildingId, projectId, showAlert, unitId]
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

      const saveInspectionId = await saveInspection(projectId, newInspection);

      if (!saveInspectionId) {
        setInspection(prevState);
        showAlert('Error at Updating Inspection', 'error');
      }
    },
    [projectId, showAlert, unitId]
  );

  const sendRenewalOfferRows = useSendRenewalOfferRows(unit, handleChangeUnit);
  const scheduleMoveOutRows = useScheduleMoveOutRows(unit, handleChangeUnit);
  const scheduleInspectionRows = useScheduleInspectionRows(
    unit,
    inspection,
    handleChangeUnit,
    handleChangeInspection
  );
  const scheduleTurnoverRows = useScheduleTurnoverRows(unit, handleChangeUnit);

  const rowsByMenu: Record<
    | NoticeSubState
    | InspectSubState
    | TurnoverSubState
    | LeaseSubState
    | LeaseLifecycle,
    RowDataType[]
  > = useMemo(
    () => ({
      [LeaseLifecycle.NOTICE]: [],
      [NoticeSubState.SendRenewalOffer]: sendRenewalOfferRows,
      [NoticeSubState.ScheduleMoveOut]: scheduleMoveOutRows,
      [LeaseLifecycle.INSPECT]: [],
      [InspectSubState.ScheduleInspection]: scheduleInspectionRows,
      [InspectSubState.ConditionReport]: [],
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
    }),
    [
      scheduleInspectionRows,
      scheduleMoveOutRows,
      scheduleTurnoverRows,
      sendRenewalOfferRows,
    ]
  );

  useEffect(() => {
    if (projectId && buildingId && unitId) {
      getUnitById(projectId, +buildingId, unitId).then((value) => {
        if (value) {
          setUnit(value);
        } else {
          showAlert('Unit not exists!', 'error');
        }
      });
      getInspectionsByUnitId(projectId, unitId).then((value) => {
        setInspection(value);
      });
    } else {
      showAlert(
        'There is something wrong, please check your connectivity!',
        'error'
      );
    }
  }, [projectId, buildingId, showAlert, unitId]);

  useEffect(() => {
    if (unit) {
      setExpandedStatus([unit.currentState]);
      setSubMenu(unit.currentSubState);
    } else {
      setExpandedStatus([]);
      setSubMenu(null);
    }
  }, [unit]);

  const handleClickStatus = useCallback((status: LeaseLifecycle) => {
    setExpandedStatus((prev) => {
      const exists = prev.find((item) => item === status);

      if (exists) {
        return prev.filter((item) => item !== status);
      }

      return [...prev, status];
    });
  }, []);

  const handleClickSubMenu = useCallback((subMenuInput: SubMenuType) => {
    setSubMenu(subMenuInput);
  }, []);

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

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center border-red-500">
      <div className="absolute left-[460px] flex h-full w-[calc(100%-460px)] items-center justify-start">
        <Suspense fallback={<Loader message="Roading building data..." />}>
          {unit ? <UnitD3Model unit={unit} /> : null}
        </Suspense>
      </div>
    </div>
  );
};

export default UnitPage;
