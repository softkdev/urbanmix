import {
  useEffect,
  useCallback,
  useState,
  useContext,
  useMemo,
  Fragment,
} from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';

import { Button, Stack, Divider } from '@mui/material';

import { useAlert } from '@/contexts/Alert/AlertContext';

import BuildingModel from '@/components/BuildingModel/BuildingModel';
import { UnitsTable } from '@/components/UnitsOverviewCard/UnitsTable';
import { Breadcrumbs } from '@/components/shared/Breadcrumbs/Breadcrumbs';

import { useAuth } from '@/shared/context/AuthProvider';
import { Project, Unit } from '@/shared/interfaces/Project';
import { AppContextProvider } from '@/shared/context/AppContextProvider';
import { useLoading } from '@/shared/context/UIContextProvider';
import {
  getProjectById,
  getUnitsByProjectId,
} from '@/shared/data/data_connector';
import { LeaseLifecycle, AnalyzingFilter } from '@/shared/enums';
import { labelsByLeaseLifecycle } from '@/components/LeaseLifecycleBar/LeaseStatusItem';

import { ProjectHighlight } from '@/components/Highlights/ProjectHighlight';
import { FilterSelect } from '@/components/shared/Selects/FilterSelect';
import AppIcon from '@/components/shared/AppIcon/AppIcon';

export default function Building() {
  const navigate = useNavigate();
  const { projectId, buildingId } = useParams<{
    projectId: string;
    buildingId: string;
  }>();
  const { setLastSelectedProjectPage } = useContext(AppContextProvider);
  const { createLoading } = useLoading();
  const { showAlert } = useAlert();
  const { userData } = useAuth();

  const [project, setProject] = useState<Project | null>(null);
  const [units, setUnits] = useState<Unit[]>([]);

  const [selectedUnitIdsMap, setSelectedUnitIdsMap] = useState<
    Record<string, boolean>
  >({});
  const [hoveredUnitId, setHoveredUnitId] = useState<string | null>(null);

  const [filters, setFilters] = useState<{
    unitFilter: string[];
    occupancyFilter: string[];
    statusFilter: string[];
    analyzeFilter: string[];
  }>({
    unitFilter: [],
    occupancyFilter: [],
    statusFilter: [],
    analyzeFilter: [AnalyzingFilter.None],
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

  const handleClickUnit = useCallback(
    (unitId: string) => {
      navigate(`units/${unitId}`);
    },
    [navigate]
  );

  const handleHoverUnit = useCallback((unitId: string | null) => {
    setHoveredUnitId(unitId);
  }, []);

  const handleSelectUnit = useCallback((unitId: string) => {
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

  const selectedUnitIds = useMemo(() => {
    const tempIds: string[] = [];

    Object.keys(selectedUnitIdsMap).forEach((key) => {
      if (selectedUnitIdsMap[key]) {
        tempIds.push(key);
      }
    });

    return tempIds;
  }, [selectedUnitIdsMap]);

  const filterItems = useMemo(() => {
    const unitType: Record<string, string> = {};

    units.forEach((unit) => {
      unitType[`${unit.numBedrooms}br`] = `${unit.numBedrooms} BR`;
    });

    unitType[`0br`] = 'Studio';

    return [
      {
        label: 'Unit',
        items: unitType,
        value: filters.unitFilter,
        onChange: (selected: string[]) => {
          setFilters((oldFilters) => ({
            ...oldFilters,
            unitFilter: selected,
          }));
        },
        multiple: true,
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
        multiple: true,
      },
      {
        label: 'Status',
        items: Object.fromEntries(
          Object.values(LeaseLifecycle).map((v) => [
            v,
            labelsByLeaseLifecycle[v],
          ])
        ),
        value: filters.statusFilter,
        onChange: (selected: string[]) => {
          setFilters((oldFilters) => ({
            ...oldFilters,
            statusFilter: selected,
          }));
        },
        multiple: true,
      },
      {
        label: 'Analyze by',
        items: {
          [AnalyzingFilter.None]: 'None',
          [AnalyzingFilter.Rent]: 'Rent',
          [AnalyzingFilter.RentBySQFT]: 'Rent / SQFT',
        },
        value: filters.analyzeFilter,
        onChange: (selected: string[]) => {
          setFilters((oldFilters) => ({
            ...oldFilters,
            analyzeFilter: selected,
          }));
        },
        className: 'text-primary border-primary/50',
        multiple: false,
      },
    ] as {
      label: string;
      items: Record<string, string>;
      value: string[];
      multiple: boolean;
      onChange: (value: string[]) => void;
      className?: string;
    }[];
  }, [
    filters.analyzeFilter,
    filters.occupancyFilter,
    filters.statusFilter,
    filters.unitFilter,
    units,
  ]);

  const filteredUnits = useMemo(
    () =>
      units
        .filter((unit) => {
          if (filters.unitFilter.length > 0) {
            return filters.unitFilter.includes(`${unit.numBedrooms}br`);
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

  const breadcrumbsPath = [
    {
      label: 'ACME Portfolio',
      href: '/portfolio',
    },
    {
      label: (
        <Stack direction="row" gap="4px" alignItems="center">
          {project?.name || ''}
          <AppIcon name="info" />
        </Stack>
      ),
      href: window.location.href,
    },
  ];

  return (
    <Stack gap="16px" className="h-full w-full min-w-[470px] p-24">
      <Breadcrumbs paths={breadcrumbsPath} />

      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Stack direction="row" gap="8px" alignItems="center">
          {filterItems.map((filter, index) => (
            <Fragment key={filter.label}>
              {index > 0 && (
                <Divider
                  orientation="vertical"
                  className="h-16 border-white/10"
                />
              )}
              <FilterSelect
                label={filter.label}
                items={filter.items}
                multiple={filter.multiple}
                selected={filter.value}
                onSelect={filter.onChange}
                className={filter.className}
              />
            </Fragment>
          ))}
        </Stack>

        {userData?.isDev && (
          <Link to={`/projects/${projectId}/${buildingId}/model`}>
            <Button variant="outlined">Edit Project</Button>
          </Link>
        )}
      </Stack>

      <ProjectHighlight units={filteredUnits} />

      <Stack direction="row" gap="24px" className="flex-1">
        <UnitsTable
          units={filteredUnits}
          onSelectUnit={handleSelectUnit}
          hoveredUnitId={hoveredUnitId}
        />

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
              units={filteredUnits}
              expandedStatus={filters.statusFilter as LeaseLifecycle[]}
              subStatus={null}
              analyzingFilter={filters.analyzeFilter[0] as AnalyzingFilter}
              selectedUnitIds={selectedUnitIds}
              onSelectUnit={handleClickUnit}
              onHoverUnit={handleHoverUnit}
            />
          ) : null}
        </Stack>
      </Stack>
    </Stack>
  );
}
