import { useEffect, useState, useMemo } from 'react';
import { Stack, Typography, IconButton } from '@mui/material';
import { twMerge } from 'tailwind-merge';

import AppIcon from '@/components/shared/AppIcon/AppIcon';

import { Table, ITableCell, ITableRow } from '@/components/shared/Table';
import { ProjectCardList } from '@/components/ProjectCard';

import { useUIContext, useLoading } from '@/shared/context/UIContextProvider';
import { useAlert } from '@/contexts/Alert/AlertContext';

import { LeaseLifecycle } from '@/shared/enums';
import { Project } from '@/shared/interfaces/Project';
import { getProjects } from '@/shared/data/data_connector';

const Portfolio = () => {
  const { setLeaseLifecycle } = useUIContext();
  const { createLoading } = useLoading();
  const { showAlert } = useAlert();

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
        Projects: {
          label: project.name,
        },
        Buildings: {
          label: `${project.buildings.length}`,
        },
        'Affordable Units': {
          label:
            affordableRent.sumOfSQFT > 0
              ? `${(
                  affordableRent.sumOfAffordableRent / affordableRent.sumOfSQFT
                ).toFixed(2)}/sqft`
              : '',
        },
        'Units Market Rate': {
          label:
            marketRent.sumOfSQFT > 0
              ? `${(
                  marketRent.sumOfMarketRent / affordableRent.sumOfSQFT
                ).toFixed(2)}/sqft`
              : '',
        },
        Floors: {
          label: `${project.buildings[0].floors || 0}`,
        },
        'Total units': {
          label: `${totalUnits}`,
        },
      } as ITableRow;
    });
  }, [projects]);

  const columns: ITableCell[] = [
    { label: 'Projects' },
    { label: 'Buildings' },
    { label: 'Affordable Units' },
    { label: 'Units Market Rate' },
    { label: 'Floors' },
    { label: 'Total units' },
  ];

  return (
    <Stack gap="16px" className="w-full min-w-[470px] p-24">
      <Typography variant="h4" className="text-stone-200">
        Portfolio
      </Typography>

      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        gap="24px"
      >
        <Typography variant="caption" className="text-stone-200">
          {projects.length} results
        </Typography>

        <Stack direction="row" alignItems="center" gap="24px">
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
        <Table rows={rows} columns={columns} idColumnIndex={0} />
      ) : (
        <ProjectCardList projects={projects} />
      )}
    </Stack>
  );
};

export default Portfolio;
