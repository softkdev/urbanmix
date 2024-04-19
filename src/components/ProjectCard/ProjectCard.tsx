import { Link } from 'react-router-dom';
import { Typography, Card, CardMedia, Stack, Tooltip } from '@mui/material';

import { Building, Unit } from '@/shared/interfaces/Project';
import { LeaseLifecycle } from '@/shared/enums';

import { useEffect, useState } from 'react';
import { useLoading } from '@/shared/context/UIContextProvider';
import { useAlert } from '@/contexts/Alert/AlertContext';
import { getUnitsByProjectId } from '@/shared/data/data_connector';
import { StatusBar } from './StatusBar';
import BuildingDisplayModel from '../BuildingDisplayModel/BuildingDisplayModel';

export type ProjectCardProps = {
  projectId: string;
  buildingId: number;
  building: Building;
  name: string;
  address: string;
  stats: Record<
    LeaseLifecycle,
    {
      units: number;
      percentage: number;
    }
  >;
  width: number;
  statusFilter: string[];
};

export function ProjectCard({
  projectId,
  buildingId,
  building,
  name,
  address,
  stats,
  width,
  statusFilter,
}: ProjectCardProps) {
  const [units, setUnits] = useState<Unit[]>([]);
  const { createLoading } = useLoading();
  const { showAlert } = useAlert();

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
  }, [projectId, buildingId, showAlert, createLoading]);

  return (
    <Card
      variant="elevation"
      elevation={0}
      className="min-w-[318px] bg-white/5 p-18 hover:bg-white/10"
      style={{ width: `${width}px` }}
    >
      <Stack gap="16px">
        <Link to={`/projects/${projectId}/${buildingId}/`}>
          <CardMedia
            component="div"
            className="center flex h-[294px] w-full cursor-pointer rounded-md bg-white bg-opacity-10 object-fill"
          >
            {building && units.length > 0 && (
              <Stack alignItems="center" width="100%">
                <BuildingDisplayModel
                  building={building}
                  units={units}
                  statusFilter={statusFilter as LeaseLifecycle[]}
                />
              </Stack>
            )}
          </CardMedia>
        </Link>
      </Stack>

      <Stack gap="4px" margin="8px 0">
        <Typography variant="h4" className="font-semibold text-stone-200">
          {name}
        </Typography>

        <Tooltip placement="bottom" className="z-[2000]" title={address}>
          <Typography variant="body2" className="truncate text-blue-500">
            {address}
          </Typography>
        </Tooltip>
      </Stack>

      <Stack direction="row" alignItems="center" gap="4px" className="w-full">
        {Object.values(LeaseLifecycle).map((status) =>
          stats[status].units ? (
            <StatusBar
              key={status}
              status={status}
              units={stats[status].units}
              percentage={stats[status].percentage}
            />
          ) : undefined
        )}
      </Stack>
    </Card>
  );
}
