import {
  useEffect,
  useCallback,
  useState,
  useContext,
  useMemo,
  MouseEvent,
} from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Button, IconButton, Popover, Stack } from '@mui/material';

import MoreVertIcon from '@mui/icons-material/MoreVert';
import ArrowRightAltIcon from '@mui/icons-material/ArrowRightAlt';
import SaveAsOutlinedIcon from '@mui/icons-material/SaveAsOutlined';

import AccordionLeaseLifecycleBar from '@/components/LeaseLifecycleBar/AccordionLeaseLifecycleBar';
import { rowsByMenu } from '@/components/LeaseLifecycleBar/LeaseLifecycleTable/mockData';

import { useUIContext, useLoading } from '@/shared/context/UIContextProvider';
import { useAlert } from '@/contexts/Alert/AlertContext';
import { useAuth } from '@/shared/context/AuthProvider';
import { AppContextProvider } from '@/shared/context/AppContextProvider';

import BuildingModel from '@/components/BuildingModel/BuildingModel';

import { Project, Unit } from '@/shared/interfaces/ProjectV2';
import {
  getProjectById,
  getUnitsByProjectId,
  saveUnit,
} from '@/shared/data/data_connectorV2';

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
  subStateMap,
  goToUnitColumn,
} from '@/components/LeaseLifecycleBar/config';
import { UnitStateForm } from '@/components/UnitStateForm/UnitStateForm';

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
  const [searchParams, setSearchParams] = useSearchParams();
  const { projectId, buildingId } = useParams<{
    projectId: string;
    buildingId: string;
  }>();
  const { setLeaseLifecycle } = useUIContext();
  const { setLastSelectedProjectPage } = useContext(AppContextProvider);
  const { createLoading } = useLoading();
  const { showAlert } = useAlert();
  const { userData } = useAuth();

  const [project, setProject] = useState<Project | null>(null);
  const [units, setUnits] = useState<Unit[]>([]);
  const [expandedStatus, setExpandedStatus] = useState<LeaseLifecycle[]>([]);
  const [subMenu, setSubMenu] = useState<SubStateType | null>(null);
  const [selectedUnitIdsMap, setSelectedUnitIdsMap] = useState<
    Record<string, boolean>
  >({});

  const [anchor, setAnchor] = useState<{
    element: HTMLElement;
    unit: Unit;
    currentState: LeaseLifecycle;
    currentSubState: SubStateType;
  } | null>(null);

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
      setLastSelectedProjectPage(projectId);
    }
  }, [projectId, setLastSelectedProjectPage]);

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
  }, [
    projectId,
    buildingId,
    showAlert,
    createLoading,
    setLastSelectedProjectPage,
  ]);

  useEffect(() => {
    if (projectId) {
      const loader = createLoading();

      loader.startLoading({ title: 'Loading Units from db...' });

      getUnitsByProjectId(projectId).then((_units) => {
        setUnits(_units);
        loader.stopLoading();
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
    createLoading,
    setLastSelectedProjectPage,
  ]);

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
    async (
      unitId: string,
      newState: LeaseLifecycle,
      newSubState?: SubStateType
    ) => {
      if (!project) {
        return;
      }

      const selectedUnitIndex = units.findIndex((unit) => unit.id === unitId);

      if (selectedUnitIndex === -1) {
        return;
      }

      const loader = createLoading();

      loader.startLoading({ title: 'Saving Unit State...' });

      const selectedUnit = units[selectedUnitIndex];

      const newUnit: Unit = {
        ...selectedUnit,
        currentState: newState,
        currentSubState:
          newSubState ||
          (Object.values(subStateMap[newState])[0] as SubStateType),
      };

      setUnits([...units.map((unit) => (unit.id === unitId ? newUnit : unit))]);
      const result = await saveUnit(project.id, newUnit);

      loader.stopLoading();

      if (!result) {
        showAlert('Error at Updating Unit', 'error');
      }
    },
    [createLoading, project, showAlert, units]
  );

  const handleClickMoreButton = useCallback(
    (event: MouseEvent<HTMLButtonElement>, unit: Unit) => {
      setAnchor({
        element: event.currentTarget,
        unit,
        currentState: unit.currentState,
        currentSubState: unit.currentSubState,
      });
    },
    []
  );

  const handleClosePopover = () => {
    setAnchor(null);
  };

  useEffect(() => {
    if (units.length > 0) {
      Object.values(LeaseLifecycle).forEach((v) => {
        rowsByMenu[v] = units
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
                  <IconButton onClick={(e) => handleClickMoreButton(e, unit)}>
                    <MoreVertIcon sx={{ color: 'white' }} />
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
          rowsByMenu[v as keyof typeof rowsByMenu] = units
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
                    <IconButton onClick={(e) => handleClickMoreButton(e, unit)}>
                      <MoreVertIcon sx={{ color: 'white' }} />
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
    handleClickMoreButton,
    handleClickStatus,
    handleClickSubMenu,
    handleClickUnit,
    project,
    selectedUnitIdsMap,
    setLeaseLifecycle,
    subMenu,
    units,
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

  const handleChangeUnit = useCallback(() => {
    if (!projectId || !buildingId || !anchor) {
      return;
    }

    handleChangeUnitStatus(
      anchor.unit.id,
      anchor.currentState,
      anchor.currentSubState
    );

    handleClosePopover();
  }, [anchor, buildingId, handleChangeUnitStatus, projectId]);

  const handleChangeCurrentState = (state: LeaseLifecycle) => {
    setAnchor((prev) => {
      if (prev) {
        return {
          ...prev,
          currentState: state,
          currentSubState: Object.values(subStateMap[state])[0] as SubStateType,
        };
      }

      return null;
    });
  };

  const handleChangeCurrentSubState = (subState: SubStateType) => {
    setAnchor((prev) => {
      if (prev) {
        return {
          ...prev,
          currentSubState: subState,
        };
      }

      return null;
    });
  };

  const containerClasses =
    expandedStatus.length === 0 && subMenu === null
      ? 'left-[250px] w-[calc(100%-250px)]'
      : 'left-[1100px] w-[calc(100%-1100px)]';

  const currentState = anchor ? anchor.currentState : LeaseLifecycle.NOTICE;
  const subStateList = Object.values(subStateMap[currentState]);

  return (
    <div className="relative -mt-[80px] flex h-full w-full flex-col items-center justify-center border-red-500">
      <div
        className={`absolute mt-[140px] flex h-full min-w-[500px] items-center justify-start ${containerClasses}`}
      >
        {project && project.buildings.length > 0 ? (
          <BuildingModel
            building={project?.buildings[0]}
            units={units}
            expandedStatus={expandedStatus}
            subStatus={subMenu}
            selectedUnitIds={selectedUnitIds}
            onSelectUnit={handleClickUnit}
            onChangeUnitStatus={handleChangeUnitStatus}
          />
        ) : null}
        {userData?.isDev && (
          <Link to={`/projects/${projectId}/${buildingId}/model`}>
            <Button variant="outlined" className="absolute right-4 top-0">
              Edit Project
            </Button>
          </Link>
        )}
      </div>

      <Popover
        open={Boolean(anchor)}
        anchorEl={anchor?.element}
        onClose={handleClosePopover}
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
        slotProps={{
          paper: {
            className: 'bg-black',
          },
        }}
      >
        {anchor !== null ? (
          <UnitStateForm
            unitId={anchor.unit.id}
            currentState={anchor.currentState}
            currentSubState={anchor.currentSubState}
            subStateList={subStateList}
            onChangeCurrentState={handleChangeCurrentState}
            onChangeCurrentSubState={handleChangeCurrentSubState}
          >
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              gap="24px"
            >
              <Button
                variant="contained"
                endIcon={<ArrowRightAltIcon className="text-white" />}
                fullWidth
              >
                <Link
                  to={`/projects/${projectId}/${buildingId}/units/${anchor.unit.id}`}
                >
                  Details
                </Link>
              </Button>
              <Button
                variant="contained"
                endIcon={<SaveAsOutlinedIcon className="text-white" />}
                onClick={handleChangeUnit}
                fullWidth
              >
                Save
              </Button>
            </Stack>
          </UnitStateForm>
        ) : null}
      </Popover>
    </div>
  );
};

export default Building;
