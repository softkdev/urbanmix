import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { twMerge } from 'tailwind-merge';

import { Stack, Typography, IconButton, Tooltip } from '@mui/material';

import AppIcon from '@/components/shared/AppIcon/AppIcon';
import { ProjectCardList } from '@/components/ProjectCard';
import {
  PortfolioFilterBar,
  PortfolioFilterItem,
  PortfolioHighlight,
} from '@/components/PortfolioHighlights';
import { Table, ITableCell, ITableRow } from '@/components/shared/Table';

import { LeaseLifecycle } from '@/shared/enums';
import { Project } from '@/shared/interfaces/Project';
import { getProjects } from '@/shared/data/data_connector';
import { useUIContext, useLoading } from '@/shared/context/UIContextProvider';
import { useAlert } from '@/contexts/Alert/AlertContext';

const Portfolio = () => {
  const { setLeaseLifecycle } = useUIContext();
  const { createLoading } = useLoading();
  const { showAlert } = useAlert();
  const navigate = useNavigate();

  const [viewMode, setViewMode] = useState<'card-list' | 'table'>('card-list');
  const [projects, setProjects] = useState<Project[]>([]);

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

  const filterItems: PortfolioFilterItem[] = [
    {
      type: 'Projects',
      list: ['Residential', 'Commercial', 'Industrial', 'Retail'],
    },
    {
      type: 'Housing',
      list: ['Residential', 'Commercial', 'Industrial', 'Retail'],
    },
    {
      type: 'Unit',
      list: ['Residential', 'Commercial', 'Industrial', 'Retail'],
    },
    {
      type: 'Occupancy',
      list: ['Residential', 'Commercial', 'Industrial', 'Retail'],
    },
    {
      type: 'Status',
      list: ['Residential', 'Commercial', 'Industrial', 'Retail'],
    },
  ];

  return (
    <Stack gap="16px" className="w-full min-w-[470px] p-24">
      <Typography variant="h4" className="text-stone-200">
        Portfolio
      </Typography>

      <PortfolioFilterBar filterItems={filterItems} />

      <PortfolioHighlight />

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
        <ProjectCardList projects={projects} />
      )}
    </Stack>
  );
};

export default Portfolio;
