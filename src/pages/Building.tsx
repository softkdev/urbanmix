import { useEffect, useCallback, useState, useMemo, Suspense } from 'react';
import {
  Link,
  useParams,
  useNavigate,
  useSearchParams,
} from 'react-router-dom';
import { Button, IconButton } from '@mui/material';

import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';

import AccordionLeaseLifecycleBar from '@/components/LeaseLifecycleBar/AccordionLeaseLifecycleBar';
import { rowsByMenu } from '@/components/LeaseLifecycleBar/LeaseLifecycleTable/mockData';

import { useUIContext, useLoading } from '@/shared/context/UIContextProvider';
import { useAlert } from '@/contexts/Alert/AlertContext';

import BuildingModel from '@/components/BuildingModel/BuildingModel';
import { Loader } from '@/components/Loader/Loader';

import { Project } from '@/shared/interfaces/Project';
import { getProjectById, saveProject } from '@/shared/data/data_connector';

import {
  LeaseLifecycle,
  NoticeSubState,
  InspectSubState,
  TurnoverSubState,
  LeaseSubState,
  DoneSubState,
} from '@/shared/enums';
import {
  LeaseLifecycleBarConfig,
  bathroomsColumn,
  bedroomsColumn,
  leaseEndColumn,
  rentColumn,
  sqftColumn,
  unitIdColumn,
  RowDataType,
  SubStateType,
  goToUnitColumn,
} from '@/components/LeaseLifecycleBar/config';
import { useAuth } from '@/shared/context/AuthProvider';

const subStatusColumns = [
  unitIdColumn,
  bedroomsColumn,
  bathroomsColumn,
  sqftColumn,
  leaseEndColumn,
  rentColumn,
  goToUnitColumn,
];
const subStatusActionColumnIds: string[] = [goToUnitColumn.id];

export const config: LeaseLifecycleBarConfig = {
  columns: subStatusColumns,
  actionColumnIds: subStatusActionColumnIds,
  tableMode: 'standard',
  steps: [
    {
      id: LeaseLifecycle.NOTICE,
      subSteps: [
        {
          id: NoticeSubState.SendRenewalOffer,
          columns: subStatusColumns,
          actionColumnIds: subStatusActionColumnIds,
          tableMode: 'standard',
        },
        {
          id: NoticeSubState.ScheduleMoveOut,
          columns: subStatusColumns,
          actionColumnIds: subStatusActionColumnIds,
          tableMode: 'standard',
        },
      ],
    },
    {
      id: LeaseLifecycle.INSPECT,
      subSteps: [
        {
          id: InspectSubState.ScheduleInspection,
          columns: subStatusColumns,
          actionColumnIds: subStatusActionColumnIds,
          tableMode: 'standard',
        },
        {
          id: InspectSubState.ConditionReport,
          columns: subStatusColumns,
          actionColumnIds: subStatusActionColumnIds,
          tableMode: 'standard',
        },
        {
          id: InspectSubState.AssignGC,
          columns: subStatusColumns,
          actionColumnIds: subStatusActionColumnIds,
          tableMode: 'standard',
        },
        {
          id: InspectSubState.ScheduleTurnoverStart,
          columns: subStatusColumns,
          actionColumnIds: subStatusActionColumnIds,
          tableMode: 'standard',
        },
      ],
    },
    {
      id: LeaseLifecycle.TURNOVER,
      subSteps: [
        {
          id: TurnoverSubState.Start,
          columns: subStatusColumns,
          actionColumnIds: subStatusActionColumnIds,
          tableMode: 'standard',
        },
        {
          id: TurnoverSubState.Complete,
          columns: subStatusColumns,
          actionColumnIds: subStatusActionColumnIds,
          tableMode: 'standard',
        },
        {
          id: TurnoverSubState.Pay,
          columns: subStatusColumns,
          actionColumnIds: subStatusActionColumnIds,
          tableMode: 'standard',
        },
        {
          id: TurnoverSubState.CompleteSignOff,
          columns: subStatusColumns,
          actionColumnIds: subStatusActionColumnIds,
          tableMode: 'standard',
        },
      ],
    },
    {
      id: LeaseLifecycle.LEASE,
      subSteps: [
        {
          id: LeaseSubState.Publish,
          columns: subStatusColumns,
          actionColumnIds: subStatusActionColumnIds,
          tableMode: 'standard',
        },
        {
          id: LeaseSubState.Show,
          columns: subStatusColumns,
          actionColumnIds: subStatusActionColumnIds,
          tableMode: 'standard',
        },
        {
          id: LeaseSubState.SignContract,
          columns: subStatusColumns,
          actionColumnIds: subStatusActionColumnIds,
          tableMode: 'standard',
        },
        {
          id: LeaseSubState.ScheduleMoveIn,
          columns: subStatusColumns,
          actionColumnIds: subStatusActionColumnIds,
          tableMode: 'standard',
        },
      ],
    },
    {
      id: LeaseLifecycle.DONE,
      subSteps: [],
    },
  ],
};

const Building = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { projectId, buildingId } = useParams<{
    projectId: string;
    buildingId: string;
  }>();
  const { setLeaseLifecycle } = useUIContext();
  const { createLoading } = useLoading();
  const { showAlert } = useAlert();
  const { userData } = useAuth();

  const [project, setProject] = useState<Project | null>(null);
  const [expandedStatus, setExpandedStatus] = useState<LeaseLifecycle[]>([]);
  const [subMenu, setSubMenu] = useState<SubStateType | null>(null);
  const [selectedUnitIdsMap, setSelectedUnitIdsMap] = useState<
    Record<string, boolean>
  >({});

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

  useEffect(() => {
    if (projectId) {
      const loader = createLoading();

      loader.startLoading({ title: 'Loading Project from db...' });

      getProjectById(projectId).then((value) => {
        if (value && value.buildings.length > 0) {
          setProject(value);
        } else {
          showAlert('Building not exists!', 'error');
        }

        loader.stopLoading();
      });
    } else {
      showAlert(
        'There is something wrong, please check your connectivity!',
        'error'
      );
    }
  }, [projectId, buildingId, showAlert, createLoading]);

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

  const handleClickUnit = useCallback((unitId: string) => {
    setSelectedUnitIdsMap((prev) => {
      if (prev[unitId]) {
        return {
          ...prev,
          [unitId]: false,
        };
      }

      return {
        ...prev,
        [unitId]: true,
      };
    });
  }, []);

  const handleChangeUnitStatus = useCallback(
    (unitId: string, newState: LeaseLifecycle) => {
      if (!project) {
        return;
      }

      const newProject: Project = {
        ...project,
        buildings: [
          {
            ...project.buildings[0],
            units: project.buildings[0].units.map((unit) => {
              if (unit.id === unitId) {
                return {
                  ...unit,
                  currentState: newState,
                };
              }

              return unit;
            }),
          },
        ],
      };

      setProject(newProject);
      saveProject(newProject);
    },
    [project]
  );

  const handleGoToUnitPage = useCallback(
    (unitId: string) => {
      navigate(`/projects/${projectId}/${buildingId}/units/${unitId}`);
    },
    [buildingId, navigate, projectId]
  );

  useEffect(() => {
    if (project && project.buildings.length > 0) {
      Object.values(LeaseLifecycle).forEach((v) => {
        rowsByMenu[v] = project.buildings[0].units
          .filter((unit) => unit.currentState === v)
          .map(
            (unit) =>
              ({
                key: unit.id || unit.name,
                [unitIdColumn.id]: unit.name || unit.id,
                [bedroomsColumn.id]: unit.numBedrooms,
                [bathroomsColumn.id]: unit.numBathrooms,
                [sqftColumn.id]: unit.sqft,
                [leaseEndColumn.id]: new Date(),
                [rentColumn.id]: 3200,
                [goToUnitColumn.id]: (
                  <IconButton onClick={() => handleGoToUnitPage(unit.id)}>
                    <ArrowForwardOutlinedIcon sx={{ color: 'white' }} />
                  </IconButton>
                ),
                selected: selectedUnitIdsMap[unit.id],
              }) as RowDataType
          );
      });

      [
        NoticeSubState,
        InspectSubState,
        TurnoverSubState,
        LeaseSubState,
      ].forEach((subStateEnum) =>
        Object.values(subStateEnum).forEach((v) => {
          rowsByMenu[v as keyof typeof rowsByMenu] = project.buildings[0].units
            .filter((unit) => unit.currentSubState === v)
            .map(
              (unit) =>
                ({
                  key: unit.id || unit.name,
                  [unitIdColumn.id]: unit.name || unit.id,
                  [bedroomsColumn.id]: unit.numBedrooms,
                  [bathroomsColumn.id]: unit.numBathrooms,
                  [sqftColumn.id]: unit.sqft,
                  [leaseEndColumn.id]: new Date(),
                  [rentColumn.id]: 3200,
                  [goToUnitColumn.id]: (
                    <IconButton onClick={() => handleGoToUnitPage(unit.id)}>
                      <ArrowForwardOutlinedIcon sx={{ color: 'white' }} />
                    </IconButton>
                  ),
                  selected: selectedUnitIdsMap[unit.id],
                }) as RowDataType
            );
        })
      );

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
            onClickRow={handleClickUnit}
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
    handleClickUnit,
    handleGoToUnitPage,
    project,
    selectedUnitIdsMap,
    setLeaseLifecycle,
    subMenu,
  ]);

  const selectedUnitIds = useMemo(() => {
    const tempIds: string[] = [];

    Object.keys(selectedUnitIdsMap).forEach((key) => {
      if (selectedUnitIdsMap[key]) {
        tempIds.push(key);
      }
    });

    return tempIds;
  }, [selectedUnitIdsMap]);

  const containerClasses =
    expandedStatus.length === 0 && subMenu === null
      ? 'left-[250px] w-[calc(100%-250px)]'
      : 'left-[1100px] w-[calc(100%-1100px)]';

  return (
    <div className="relative -mt-[80px] flex h-full w-full flex-col items-center justify-center border-red-500">
      <div
        className={`absolute mt-[140px] flex h-full min-w-[500px] items-center justify-start ${containerClasses}`}
      >
        <Suspense fallback={<Loader title="Rendering building..." center />}>
          {project && project.buildings.length > 0 ? (
            <BuildingModel
              building={project?.buildings[0]}
              expandedStatus={expandedStatus}
              subStatus={subMenu}
              selectedUnitIds={selectedUnitIds}
              onSelectUnit={handleClickUnit}
              onChangeUnitStatus={handleChangeUnitStatus}
            />
          ) : null}
        </Suspense>
        {userData?.isDev && (
          <Link to={`/projects/${projectId}/${buildingId}/model`}>
            <Button variant="outlined" className="absolute right-4 top-0">
              Edit Project
            </Button>
          </Link>
        )}
      </div>
    </div>
  );
};

export default Building;
