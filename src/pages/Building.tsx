import { useEffect, useCallback, useState, useContext, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';

import {
  Button,
  Popover,
  Stack,
  Breadcrumbs,
  Link as MLink,
} from '@mui/material';

import ArrowRightAltIcon from '@mui/icons-material/ArrowRightAlt';
import SaveAsOutlinedIcon from '@mui/icons-material/SaveAsOutlined';

import { useAlert } from '@/contexts/Alert/AlertContext';

import {
  SubStateType,
  subStateMap,
} from '@/components/LeaseLifecycleBar/config';
import BuildingModel from '@/components/BuildingModel/BuildingModel';
import { UnitsTable } from '@/components/UnitsOverviewCard/UnitsTable';
import { UnitStateForm } from '@/components/UnitStateForm/UnitStateForm';
// import { PortfolioFilterItem } from '@/components/Highlights/PortfolioFilterBar';

import { useAuth } from '@/shared/context/AuthProvider';
import { Project, Unit } from '@/shared/interfaces/Project';
import { AppContextProvider } from '@/shared/context/AppContextProvider';
import { useUIContext, useLoading } from '@/shared/context/UIContextProvider';
import {
  getProjectById,
  getUnitsByProjectId,
  saveUnit,
} from '@/shared/data/data_connector';
import { LeaseLifecycle } from '@/shared/enums';
import { ProjectHighlight } from '@/components/Highlights/ProjectHighlight';
import { FilterSelect } from '@/components/shared/Selects/FilterSelect';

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
  const [filters, setFilters] = useState<{
    unitFilter: string[];
    occupancyFilter: string[];
    statusFilter: string[];
  }>({
    unitFilter: [],
    occupancyFilter: [],
    statusFilter: [],
  });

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

  const filterItems = useMemo(
    () =>
      [
        {
          label: 'Unit',
          items: project
            ? Object.fromEntries(
                Object.keys(
                  project.buildings[0].unitSummary.summariesByType
                ).map((key) => [key.toLowerCase(), key])
              )
            : {},
          value: filters.unitFilter,
          onChange: (selected: string[]) => {
            setFilters((oldFilters) => ({
              ...oldFilters,
              unitFilter: selected,
            }));
          },
        },
        {
          label: 'Occupancy',
          items: {
            occupied: 'Occupied',
            vacant: 'Vacant',
          },
          value: filters.occupancyFilter,
          onChange: (selected: string[]) => {
            setFilters((oldFilters) => ({
              ...oldFilters,
              occupancyFilter: selected,
            }));
          },
        },
        {
          label: 'Status',
          items: {
            [LeaseLifecycle.NOTICE]: 'Renewal',
            [LeaseLifecycle.INSPECT]: 'Inspect',
            [LeaseLifecycle.TURNOVER]: 'Make-Ready',
            [LeaseLifecycle.LEASE]: 'Lease',
          },
          value: filters.statusFilter,
          onChange: (selected: string[]) => {
            setFilters((oldFilters) => ({
              ...oldFilters,
              statusFilter: selected,
            }));
          },
        },
      ] as {
        label: string;
        items: Record<string, string>;
        value: string[];
        onChange: (value: string[]) => void;
      }[],
    [filters.occupancyFilter, filters.statusFilter, filters.unitFilter, project]
  );

  const filteredUnits = useMemo(
    () =>
      units
        .filter((unit) => {
          if (filters.unitFilter.length > 0) {
            return filters.unitFilter.includes(unit.type.toLowerCase());
          }

          return true;
        })
        .filter((unit) => {
          if (filters.occupancyFilter.length > 0) {
            const str =
              unit.currentState === LeaseLifecycle.DONE ? 'occupied' : 'vacant';

            return filters.occupancyFilter.includes(str);
          }

          return true;
        })
        .filter((unit) => {
          if (filters.statusFilter.length > 0) {
            return filters.statusFilter.includes(unit.currentState);
          }

          return true;
        }),
    [filters, units]
  );

  if (!project) {
    return null;
  }

  const currentState = anchor ? anchor.currentState : LeaseLifecycle.NOTICE;
  const subStateList = Object.values(subStateMap[currentState]);

  return (
    <Stack gap="16px" className="h-full w-full min-w-[470px]">
      <Stack gap="16px" className="z-20 bg-gray-950 p-24">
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

        <Stack direction="row" gap="16px" alignItems="center">
          {filterItems.map((filter) => (
            <FilterSelect
              key={filter.label}
              label={filter.label}
              items={filter.items}
              selected={filter.value}
              onSelect={filter.onChange}
            />
          ))}
        </Stack>

        <ProjectHighlight unitSummary={project.buildings[0].unitSummary} />
      </Stack>

      <Stack direction="row" gap="24px" className="w-full flex-1 px-24 pb-24">
        <UnitsTable units={filteredUnits} />

        <Stack
          direction="row"
          alignItems="center"
          style={{
            width: `calc(100% - 714px)`,
          }}
        >
          {project.buildings.length > 0 ? (
            <BuildingModel
              building={project.buildings[0]}
              units={units}
              expandedStatus={filters.statusFilter as LeaseLifecycle[]}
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
        </Stack>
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
