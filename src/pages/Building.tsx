import { useEffect, useCallback, useState, useMemo, Fragment } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { twMerge } from 'tailwind-merge';

import {
  Button,
  Stack,
  Divider,
  Modal,
  Box,
  Collapse,
  IconButton,
} from '@mui/material';

import { useAlert } from '@/contexts/Alert/AlertContext';

import BuildingModel from '@/components/BuildingModel/BuildingModel';
import { UnitMixTabContent } from '@/components/BuildingTabs/UnitMixTabContent';
import { Breadcrumbs } from '@/components/shared/Breadcrumbs/Breadcrumbs';
import { TabListItem, Tabs } from '@/components/shared/Tabs/Tabs';

import { useAuth } from '@/shared/context/AuthProvider';
import { Project, Unit, ActionItem } from '@/shared/interfaces/Project';
import { useLoading } from '@/shared/context/UIContextProvider';
import {
  getActionsByProjectId,
  getProjectById,
  getUnitsByProjectId,
} from '@/shared/data/data_connector';
import { LeaseLifecycle, AnalyzingFilter } from '@/shared/enums';

import { FilterSelect } from '@/components/shared/Selects/FilterSelect';
import { ArrowIcon } from '@/components/shared/Icons/ArrowIcon';
import AppIcon from '@/components/shared/AppIcon/AppIcon';

import { labelsByLeaseLifecycle } from '@/components/LeaseLifecycleBar/LeaseStatusItem';
import { ProjectHighlight } from '@/components/Highlights/ProjectHighlight';
import { UnitModalContent } from '@/components/ActionModals/units/UnitModalContent';
import { TodoTabContent } from '@/components/BuildingTabs/TodoTabContent';

export default function Building() {
  const navigate = useNavigate();
  const { projectId, buildingId } = useParams<{
    projectId: string;
    buildingId: string;
  }>();
  const { createLoading } = useLoading();
  const { showAlert } = useAlert();
  const { userData, selectedOption, isEditMode } = useAuth();

  const [tabKey, setTabKey] = useState<string>('todos');
  const [project, setProject] = useState<Project | null>(null);
  const [units, setUnits] = useState<Unit[]>([]);
  const [actionItems, setActionItems] = useState<ActionItem[]>([]);
  const [selectedActionId, setSelectedActionId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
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

      getUnitsByProjectId(projectId).then((_units) => {
        setUnits(_units);
      });

      getActionsByProjectId(projectId).then((value) => {
        setActionItems(value);
      });
    } else {
      showAlert(
        'There is something wrong, please check your connectivity!',
        'error'
      );
    }
  }, [createLoading, projectId, showAlert]);

  const handleClickUnit = useCallback(
    (unitId: string) => {
      navigate(`units/${unitId}`);
    },
    [navigate]
  );

  const handleHoverUnit = useCallback((unitId: string | null) => {
    setHoveredUnitId(unitId);
  }, []);

  // const handleClickActionItem = useCallback((actionId: string) => {
  //   setSelectedActionId(actionId);
  //   setIsModalOpen(true);
  // }, []);

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedActionId(null);
  };

  const handleChangeModal = (open: boolean) => {
    if (!open) {
      setSelectedActionId(null);
    }
    setIsModalOpen(open);
  };

  const filterItems = useMemo(() => {
    const unitType: Record<string, string> = {};

    units.forEach((unit) => {
      unitType[`${unit.numBedrooms}`] = `${unit.numBedrooms} BR`;
    });

    unitType[`0`] = 'Studio';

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
        className: 'border-primary',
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

  const filteredActionItems = useMemo(() => {
    const unitIds = filteredUnits.map((unit) => unit.id);

    return actionItems.filter((action) => unitIds.includes(action.unitId));
  }, [actionItems, filteredUnits]);

  if (!project) {
    return null;
  }

  const tabList: TabListItem[] = [
    {
      tabId: 'todos',
      label: 'To Do',
      iconName: 'actions',
      status: filteredActionItems.length,
    },
    {
      tabId: 'unitmix',
      label: 'UnitMix',
      iconName: 'file',
      status: filteredUnits.length,
    },
  ];

  const breadcrumbsPath = [
    {
      label:
        selectedOption.value !== 'all' ? selectedOption.label : 'Portfolio',
      href: '/portfolio',
    },
    {
      label: (
        <Stack direction="row" gap="4px" alignItems="center">
          {project?.name || ''}
          {project?.address && !project.address.includes(project?.name)
            ? `, ${project.address}`
            : ''}
          <AppIcon name="info" />
        </Stack>
      ),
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

        {userData?.isDev && isEditMode && (
          <Link to={`/projects/${projectId}/${buildingId}/model`}>
            <Button variant="outlined">Edit Project</Button>
          </Link>
        )}
      </Stack>

      <ProjectHighlight units={filteredUnits} />

      <Stack direction="row" className="flex-1" gap="16px">
        <Collapse in={!collapsed} orientation="horizontal">
          <Stack gap="18px" className="h-full">
            <Tabs items={tabList} tabKey={tabKey} setTabKey={setTabKey} />

            {tabKey === 'todos' ? (
              <TodoTabContent actionItems={filteredActionItems} />
            ) : null}
            {tabKey === 'unitmix' ? (
              <UnitMixTabContent
                units={filteredUnits}
                onSelectUnit={handleHoverUnit}
                hoveredUnitId={hoveredUnitId}
              />
            ) : null}
          </Stack>
        </Collapse>

        <Stack
          direction="row"
          alignItems="center"
          className={twMerge(
            'relative min-h-[700px]',
            collapsed ? 'w-full' : 'w-[calc(100%-734px)]'
          )}
        >
          <IconButton className="absolute left-0 top-0 z-20 rounded-md bg-white/10 p-4 hover:bg-white/20">
            <ArrowIcon
              className={twMerge(
                'cursor-pointer text-stone-200',
                collapsed && 'rotate-180'
              )}
              onClick={() => setCollapsed(!collapsed)}
            />
          </IconButton>
          {project.buildings.length > 0 ? (
            <BuildingModel
              building={project.buildings[0]}
              units={filteredUnits}
              expandedStatus={filters.statusFilter as LeaseLifecycle[]}
              subStatus={null}
              analyzingFilter={filters.analyzeFilter[0] as AnalyzingFilter}
              selectedUnitIds={hoveredUnitId ? [hoveredUnitId] : []}
              onSelectUnit={handleClickUnit}
              onHoverUnit={handleHoverUnit}
            />
          ) : null}
        </Stack>
      </Stack>

      <Modal open={isModalOpen} onClose={handleCloseModal}>
        <Box
          component="div"
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-[10px] border border-stone-200 border-opacity-[0.15] shadow outline-none"
        >
          {selectedActionId ? (
            <UnitModalContent
              readonly
              actionId={selectedActionId}
              onChangeModalOpen={handleChangeModal}
              onSaveAction={() => {
                return new Promise((resolve) => {
                  resolve();
                });
              }}
              onSaveInspection={() => {}}
              onIgnoreActions={() => {}}
              onReinspectionAction={() => {}}
              onNewInspectionAction={() => {}}
              onNewMakeReadyAction={() => {}}
              onSetNewTenant={() => {}}
            />
          ) : null}
        </Box>
      </Modal>
    </Stack>
  );
}
