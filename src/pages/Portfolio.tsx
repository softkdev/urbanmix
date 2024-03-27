import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { twMerge } from 'tailwind-merge';

import { Stack, Typography, IconButton, Tooltip } from '@mui/material';

import AppIcon from '@/components/shared/AppIcon/AppIcon';
import { ProjectCardList } from '@/components/ProjectCard';
import { PortfolioHighlight } from '@/components/Highlights';
import { Table, ITableCell, ITableRow } from '@/components/shared/Table';

import { LeaseLifecycle } from '@/shared/enums';
import { Project } from '@/shared/interfaces/Project';
import { getProjects } from '@/shared/data/data_connector';
import { useUIContext, useLoading } from '@/shared/context/UIContextProvider';
import { useAlert } from '@/contexts/Alert/AlertContext';
import { FilterSelect } from '@/components/shared/Selects/FilterSelect';
import { labelsByLeaseLifecycle } from '@/components/LeaseLifecycleBar/LeaseStatusItem';

const Portfolio = () => {
  const { setLeaseLifecycle } = useUIContext();
  const { createLoading } = useLoading();
  const { showAlert } = useAlert();
  const navigate = useNavigate();

  const [viewMode, setViewMode] = useState<'card-list' | 'table'>('card-list');
  const [projects, setProjects] = useState<Project[]>([]);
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

  useEffect(() => {
    const loader = createLoading();

    loader.startLoading({ title: 'Loading Projects...' });

    getProjects().then((value) => {
      if (value && value.length > 0) {
        setProjects(value);
      } else {
        showAlert('Building not exists!', 'error');
      }

      loader.stopLoading();
    });
  }, [showAlert, createLoading]);

  useEffect(() => {
    setLeaseLifecycle({
      mode: 'none',
    });

    return () => {
      setLeaseLifecycle({
        mode: 'standard',
      });
    };
  }, [setLeaseLifecycle]);

  const handleClickRow = (id: string) => {
    navigate(id);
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

  return (
    <Stack gap="16px" className="w-full min-w-[470px] p-24">
      <Typography variant="h4" className="text-stone-200">
        ACME Portfolio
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

      <PortfolioHighlight unitSummaries={unitSummaries} />

      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        gap="24px"
      >
        <Typography variant="caption" className="text-stone-200">
          {projects.length} results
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
    </Stack>
  );
};

export default Portfolio;
