import {
  useEffect,
  useCallback,
  useState,
  useMemo,
  useContext,
  Suspense,
} from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Typography, Link, Breadcrumbs } from '@mui/material';

import NavigateNextIcon from '@mui/icons-material/NavigateNext';

import AccordionLeaseLifecycleBar from '@/components/LeaseLifecycleBar/AccordionLeaseLifecycleBar';

import { AppContextProvider } from '@/shared/context/AppContextProvider';
import { useUIContext, useLoading } from '@/shared/context/UIContextProvider';
import { useAlert } from '@/contexts/Alert/AlertContext';

import { Unit } from '@/shared/interfaces/Project';
import { getUnitById, saveUnit } from '@/shared/data/data_connector';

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
  subStateMap,
} from '@/components/LeaseLifecycleBar/config';
import {
  useScheduleInspectionRows,
  useScheduleMoveOutRows,
  useSendRenewalOfferRows,
  useConditionReportRows,
  useScheduleTurnoverRows,
  comingSoonRows,
} from '@/components/LeaseLifecycleBar/LeaseLifecycleTable/ComponentRows';

import { UnitD3Model } from '@/components/UnitD3Model/UnitD3Model';
import { Loader } from '@/components/Loader/Loader';
import { UnitStateForm } from '@/components/UnitStateForm/UnitStateForm';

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

  const { setLastSelectedUnitPage } = useContext(AppContextProvider);
  const { setLeaseLifecycle } = useUIContext();
  const { showAlert } = useAlert();
  const { createLoading } = useLoading();

  const [unit, setUnit] = useState<Unit | null>(null);
  const [buildingModelPath, setBuildingModelPath] = useState<string | null>(
    null
  );
  const [projectName, setProjectName] = useState<string | null>(null);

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
    (subMenuInput: SubStateType, menu?: LeaseLifecycle) => {
      if (menu) {
        setExpandedStatus((prev) => [
          ...prev.filter((item) => item !== menu),
          menu,
        ]);

        setSearchParams((prev) => {
          prev.set('state', menu);

          return prev;
        });
      }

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

      handleClickSubMenu(newUnit.currentSubState, newUnit.currentState);
    },
    [
      buildingId,
      createLoading,
      handleClickSubMenu,
      projectId,
      showAlert,
      unitId,
    ]
  );

  const handleCleanSubMenu = useCallback(() => {
    setSubMenu(null);
  }, []);

  const sendRenewalOfferRows = useSendRenewalOfferRows(unit, handleChangeUnit);
  const scheduleMoveOutRows = useScheduleMoveOutRows(unit, handleChangeUnit);
  const scheduleInspectionRows = useScheduleInspectionRows(
    projectId,
    unit,
    handleChangeUnit
  );
  const conditionReportRows = useConditionReportRows(
    subMenu === InspectSubState.ConditionReport,
    projectId,
    unit,
    handleChangeUnit,
    handleCleanSubMenu
  );
  const scheduleTurnoverRows = useScheduleTurnoverRows(unit, handleChangeUnit);

  const rowsByMenu: Record<SubStateType | LeaseLifecycle, RowDataType[]> =
    useMemo(
      () => ({
        [LeaseLifecycle.NOTICE]: [],
        [NoticeSubState.SendRenewalOffer]:
          comingSoonRows() || sendRenewalOfferRows,
        [NoticeSubState.ScheduleMoveOut]:
          comingSoonRows() || scheduleMoveOutRows,
        [LeaseLifecycle.INSPECT]: [],
        [InspectSubState.ScheduleInspection]: scheduleInspectionRows,
        [InspectSubState.ConditionReport]: conditionReportRows,
        [InspectSubState.AssignGC]: comingSoonRows(),
        [InspectSubState.ScheduleTurnoverStart]: scheduleTurnoverRows,
        [LeaseLifecycle.TURNOVER]: [],
        [TurnoverSubState.Start]: comingSoonRows(),
        [TurnoverSubState.Complete]: comingSoonRows(),
        [TurnoverSubState.Pay]: comingSoonRows(),
        [TurnoverSubState.CompleteSignOff]: comingSoonRows(),
        [LeaseLifecycle.LEASE]: [],
        [LeaseSubState.Publish]: comingSoonRows(),
        [LeaseSubState.Show]: comingSoonRows(),
        [LeaseSubState.SignContract]: comingSoonRows(),
        [LeaseSubState.ScheduleMoveIn]: comingSoonRows(),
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
      setLastSelectedUnitPage({
        projectId,
        unitId,
      });

      const loader = createLoading();

      loader.startLoading({ title: 'Loading Unit...' });

      getUnitById(projectId, +buildingId, unitId).then((value) => {
        loader.stopLoading();

        if (value) {
          setUnit(value.unit);
          setBuildingModelPath(value.buildingModelPath);
          setProjectName(value.projectName);
        } else {
          showAlert('Unit not exists!', 'error');
        }
      });
    } else {
      showAlert(
        'There is something wrong, please check your connectivity!',
        'error'
      );
    }
  }, [
    projectId,
    buildingId,
    showAlert,
    unitId,
    createLoading,
    setLastSelectedUnitPage,
  ]);

  const handleChangeCurrentState = (state: LeaseLifecycle) => {
    if (unit === null) {
      return;
    }

    const newUnit = {
      ...unit,
      currentState: state,
    };

    handleChangeUnit(newUnit);
  };

  const handleChangeCurrentSubState = (subState: SubStateType) => {
    if (unit === null) {
      return;
    }

    const newUnit: Unit = {
      ...unit,
      currentSubState: subState,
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
      <div className="absolute left-[30px] top-0">
        <Breadcrumbs
          className="flex items-center"
          separator={<NavigateNextIcon className="text-[#64748b]" />}
          sx={{
            '& .MuiBreadcrumbs-separator': {
              m: 0,
              p: 0,
            },
          }}
        >
          <Link color="primary" href={`/projects/${projectId}/${buildingId}`}>
            {projectName || 'Building'}
          </Link>
          <Typography variant="body1" className="text-[#64748b]">
            {unitId}
          </Typography>
        </Breadcrumbs>
      </div>

      <div className="absolute left-[460px] flex h-full w-[calc(100%-460px)] items-center justify-center">
        <Suspense fallback={<Loader title="Rendering Unit Modal..." center />}>
          {unit && buildingModelPath ? (
            <UnitD3Model buildingModelPath={buildingModelPath} unit={unit} />
          ) : null}
        </Suspense>
      </div>
      {unit ? (
        <div className="absolute right-[20px] top-[20px]">
          <UnitStateForm
            unitId={unit.id}
            currentState={unit.currentState}
            currentSubState={unit.currentSubState}
            subStateList={subStateList}
            onChangeCurrentState={handleChangeCurrentState}
            onChangeCurrentSubState={handleChangeCurrentSubState}
          />
        </div>
      ) : null}
    </div>
  );
};

export default UnitPage;
