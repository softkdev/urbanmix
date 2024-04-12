import { useState, useMemo, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { twMerge } from 'tailwind-merge';
import {
  Stack,
  Typography,
  IconButton,
  Tooltip,
  Modal,
  Box,
} from '@mui/material';

import { ActionItem, Project } from '@/shared/interfaces/Project';
import { getActions } from '@/shared/data/data_connector';

import AppIcon from '@/components/shared/AppIcon/AppIcon';
import { ProjectCardList } from '@/components/ProjectCard';
import { PortfolioHighlight } from '@/components/Highlights';
import { Table, ITableCell, ITableRow } from '@/components/shared/Table';

import { LeaseLifecycle } from '@/shared/enums';
import { useProjects } from '@/shared/hooks/useProjects';

import { FilterSelect } from '@/components/shared/Selects/FilterSelect';
import { labelsByLeaseLifecycle } from '@/components/LeaseLifecycleBar/LeaseStatusItem';
import { UnitModalContent } from '@/components/ActionModals/units/UnitModalContent';

const Portfolio = () => {
  const navigate = useNavigate();
  const projects = useProjects();

  const [viewMode, setViewMode] = useState<'card-list' | 'table'>('card-list');
  const [filters, setFilters] = useState<{
    projectFilter: string[];
    houseFilter: string[];
    unitFilter: string[];
    occupancyFilter: string[];
    statusFilter: string[];
  }>({
    projectFilter: [],
    houseFilter: [],
    unitFilter: [],
    occupancyFilter: [],
    statusFilter: [],
  });
  const [actionItems, setActionItems] = useState<ActionItem[]>([]);
  const [selectedActionId, setSelectedActionId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    getActions().then((value) => {
      setActionItems(value);
    });
  }, []);

  const handleClickRow = (id: string) => {
    navigate(id);
  };

  const handleClickActionItem = useCallback((actionId: string) => {
    setSelectedActionId(actionId);
    setIsModalOpen(true);
  }, []);

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedActionId(null);
  };

  const handleChangeModal = (open: boolean) => {
    if (open === false) {
      setSelectedActionId(null);
    }
    setIsModalOpen(open);
  };

  const rows: ITableRow[] = useMemo(() => {
    return projects.map((project) => {
      const totalUnits = Object.values(LeaseLifecycle).reduce(
        (acc, item) =>
          acc +
          Object.values(project.buildings[0].unitSummary.unitCnt[item]).reduce(
            (acc1, item1) => acc1 + item1,
            0
          ),
        0
      );

      const { affordableRent, marketRent } = project.buildings[0].unitSummary;

      return {
        id: `/projects/${project.id}/${project.buildings[0].id}`,
        data: {
          Projects: {
            label: project.name,
          },
          Buildings: {
            label: `${project.buildings.length}`,
          },
          'Affordable Rate Units': {
            label: `$${(
              affordableRent.sumOfAffordableRent / affordableRent.sumOfSQFT
            ).toFixed(2)}/sqft`,
          },
          'Market Rate Units': {
            label: `$${(
              marketRent.sumOfMarketRent / affordableRent.sumOfSQFT
            ).toFixed(2)}/sqft`,
          },
          Floors: {
            label: `${project.buildings[0].floors || 0}`,
          },
          'Total units': {
            label: `${totalUnits}`,
          },
        },
      } as ITableRow;
    });
  }, [projects]);

  const columns: ITableCell[] = [
    { label: 'Projects' },
    { label: 'Buildings' },
    {
      label: 'Affordable Rate Units',
      children: (
        <Stack direction="row" alignItems="center" gap="4px">
          Affordable Rate Units
          <Tooltip
            title="Avg. price per sqft of affordable units in the portfolio"
            slotProps={{ tooltip: { className: '!max-w-[500px]' } }}
            placement="top"
          >
            <div>
              <AppIcon name="info" fontSize={14} />
            </div>
          </Tooltip>
        </Stack>
      ),
    },
    {
      label: 'Market Rate Units',
      children: (
        <Stack direction="row" alignItems="center" gap="4px">
          Market Rate Units
          <Tooltip
            title="Avg. price per sqft of market units in the portfolio"
            placement="top"
            slotProps={{ tooltip: { className: '!max-w-[500px]' } }}
          >
            <div>
              <AppIcon name="info" fontSize={14} />
            </div>
          </Tooltip>
        </Stack>
      ),
    },
    { label: 'Floors' },
    { label: 'Total units' },
  ];

  const unitSummaries = useMemo(
    () => projects.map((project) => project.buildings[0].unitSummary),
    [projects]
  );

  const filterItems: {
    label: string;
    items: Record<string, string>;
    value: string[];
    onChange: (value: string[]) => void;
  }[] = [
    {
      label: 'Projects',
      items: {
        residential: 'Residential',
        commerical: 'Commercial',
        industrial: 'Industrial',
        retail: 'Retail',
      },
      value: filters.projectFilter,
      onChange: (selected: string[]) => {
        setFilters((oldFilters) => ({
          ...oldFilters,
          projectFilter: selected,
        }));
      },
    },
    {
      label: 'Housing',
      items: {
        market: 'Market',
        affordable: 'Affordable',
        stabilized: 'Stabilized',
      },
      value: filters.houseFilter,
      onChange: (selected: string[]) => {
        setFilters((oldFilters) => ({
          ...oldFilters,
          houseFilter: selected,
        }));
      },
    },
    {
      label: 'Unit',
      items: {
        studio: 'Studio',
        '1br': '1BR',
        '2br': '2BR',
        '3br': '3BR',
      },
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
      items: Object.fromEntries(
        Object.values(LeaseLifecycle).map((v) => [v, labelsByLeaseLifecycle[v]])
      ),
      value: filters.statusFilter,
      onChange: (selected: string[]) => {
        setFilters((oldFilters) => ({
          ...oldFilters,
          statusFilter: selected,
        }));
      },
    },
  ];

  const filteredProjects = useMemo(
    () =>
      projects.filter((project) => {
        if (filters.projectFilter.length === 0) {
          return true;
        }

        return filters.projectFilter.includes(
          project.buildings[0].type.toLowerCase()
        );
      }),
    [filters, projects]
  );

  const filteredActionItems = useMemo(() => {
    const projectMap = new Map<string, Project>();

    filteredProjects.map((project) => projectMap.set(project.id, project));

    return actionItems
      .map((action) => {
        const project = projectMap.get(action.projectId);

        if (!project) {
          return null;
        }

        return {
          ...action,
          project,
        };
      })
      .filter((action) => !!action) as (ActionItem & {
      project: Project;
    })[];
  }, [actionItems, filteredProjects]);

  return (
    <Stack gap="16px" className="w-full min-w-[470px] p-24">
      <Typography variant="h4" className="text-stone-200">
        Porfolio
      </Typography>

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

      <PortfolioHighlight
        unitSummaries={unitSummaries}
        actions={filteredActionItems}
        onClickActionItem={handleClickActionItem}
      />

      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        gap="24px"
      >
        <Typography variant="caption" className="text-stone-200">
          {filteredProjects.length} results
        </Typography>

        <Stack direction="row" alignItems="center" gap="8px">
          <IconButton onClick={() => setViewMode('card-list')}>
            <AppIcon
              name="grid"
              className={twMerge([
                viewMode === 'card-list' ? 'text-pink-600' : 'text-stone-200',
              ])}
              width={24}
            />
          </IconButton>
          <IconButton onClick={() => setViewMode('table')}>
            <AppIcon
              name="menu"
              className={twMerge([
                viewMode === 'table' ? 'text-pink-600' : 'text-stone-200',
              ])}
              width={24}
            />
          </IconButton>
        </Stack>
      </Stack>

      {viewMode === 'table' ? (
        <Table rows={rows} columns={columns} onClickRow={handleClickRow} />
      ) : (
        <ProjectCardList projects={filteredProjects} />
      )}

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
};

export default Portfolio;
