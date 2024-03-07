import { useEffect, useCallback, useState, useContext, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Button,
  IconButton,
  Popover,
  Stack,
  Breadcrumbs,
  Link as MLink,
  Typography,
} from '@mui/material';
import { twMerge } from 'tailwind-merge';

import ArrowRightAltIcon from '@mui/icons-material/ArrowRightAlt';
import SaveAsOutlinedIcon from '@mui/icons-material/SaveAsOutlined';

import AppIcon from '@/components/shared/AppIcon/AppIcon';

import { useUIContext, useLoading } from '@/shared/context/UIContextProvider';
import { useAlert } from '@/contexts/Alert/AlertContext';
import { useAuth } from '@/shared/context/AuthProvider';
import { AppContextProvider } from '@/shared/context/AppContextProvider';

import BuildingModel from '@/components/BuildingModel/BuildingModel';
import { StatusInfo } from '@/components/UnitsOverviewCard/StatusInfo';
import { UnitsOverviewCard } from '@/components/UnitsOverviewCard/UnitsOverviewCard';

import { getStats } from '@/components/ProjectCard/ProjectCardList';

import { Project, Unit } from '@/shared/interfaces/Project';
import {
  getProjectById,
  getUnitsByProjectId,
  saveUnit,
} from '@/shared/data/data_connector';

import { LeaseLifecycle } from '@/shared/enums';
import {
  SubStateType,
  subStateMap,
} from '@/components/LeaseLifecycleBar/config';
import { UnitStateForm } from '@/components/UnitStateForm/UnitStateForm';

export default function Building() {
  const { projectId, buildingId } = useParams<{
    projectId: string;
    buildingId: string;
  }>();
  const { setLeaseLifecycle } = useUIContext();
  const { setLastSelectedProjectPage } = useContext(AppContextProvider);
  const { createLoading } = useLoading();
  const { showAlert } = useAlert();
  const { userData } = useAuth();

  const [collapsed, setCollapsed] = useState(true);
  const [project, setProject] = useState<Project | null>(null);
  const [units, setUnits] = useState<Unit[]>([]);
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

  const handleClosePopover = () => {
    setAnchor(null);
  };

  useEffect(() => {
    setLeaseLifecycle({ mode: 'none' });
  }, [setLeaseLifecycle]);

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

  const unitsMap = useMemo(
    () =>
      Object.fromEntries(
        Object.values(LeaseLifecycle).map((v) => [
          v,
          units.filter((unit) => unit.currentState === v),
        ])
      ),
    [units]
  );

  if (!project) {
    return null;
  }

  const stats = getStats(project.buildings[0].unitSummary.unitCnt);

  const currentState = anchor ? anchor.currentState : LeaseLifecycle.NOTICE;
  const subStateList = Object.values(subStateMap[currentState]);

  return (
    <Stack gap="16px" className="w-full min-w-[470px]">
      <Stack gap="16px" className="sticky top-0 z-20 bg-gray-950 p-24">
        <Breadcrumbs
          aria-label="breadcrumb"
          className="flex items-center text-stone-200 text-opacity-50"
        >
          <MLink
            underline="hover"
            fontSize={20}
            color="#E6E3E380"
            href="/portfolio"
          >
            Portfolio
          </MLink>
          <MLink underline="hover" fontSize={20} color="#E6E3E3">
            {project?.name || ''}
          </MLink>
        </Breadcrumbs>

        <Typography variant="caption" className="text-stone-200">
          {units.length} units
        </Typography>

        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="flex-end"
          className="min-w-[470px]"
        >
          <Stack
            direction="row"
            alignItems="flex-end"
            gap="24px"
            className="md:flex-col lg:flex-row"
          >
            {Object.values(LeaseLifecycle).map((v) => (
              <StatusInfo
                key={v}
                units={stats[v].units}
                percentage={stats[v].percentage}
                status={v}
                collapsed={false}
              />
            ))}
          </Stack>

          <Stack direction="row" alignItems="center" gap="24px">
            <IconButton className="p-0" onClick={() => setCollapsed(true)}>
              <AppIcon
                name="layer"
                className={twMerge([
                  collapsed ? 'text-pink-600' : 'text-stone-200',
                ])}
                width={24}
              />
            </IconButton>
            <IconButton className="p-0" onClick={() => setCollapsed(false)}>
              <AppIcon
                name="menu"
                className={twMerge([
                  !collapsed ? 'text-pink-600' : 'text-stone-200',
                ])}
                width={24}
              />
            </IconButton>
          </Stack>
        </Stack>
      </Stack>

      <Stack direction="row" gap="24px" className="w-full px-24 pb-24">
        <Stack gap="16px">
          {Object.values(LeaseLifecycle).map((v) => (
            <UnitsOverviewCard
              key={v}
              statistic={{
                units: stats[v].units,
                percentage: stats[v].percentage,
                status: v,
              }}
              units={unitsMap[v]}
              collapsed={collapsed}
            />
          ))}
        </Stack>

        <div
          className={twMerge(
            'sticky top-[200px] flex h-[calc(100vh-220px)] items-center justify-start'
          )}
          style={{ width: `calc(100% - ${collapsed ? '240px' : '714px'})` }}
        >
          {project.buildings.length > 0 ? (
            <BuildingModel
              building={project.buildings[0]}
              units={units}
              expandedStatus={[]}
              subStatus={null}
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
      </Stack>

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
    </Stack>
  );
}
