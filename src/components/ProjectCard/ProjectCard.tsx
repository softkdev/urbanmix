import { Link } from 'react-router-dom';
import {
  Typography,
  Card,
  CardMedia,
  Stack,
  Tooltip,
  Box,
} from '@mui/material';

import { Building, Unit } from '@/shared/interfaces/Project';
import { AnalyzingFilter, LeaseLifecycle } from '@/shared/enums';

import { useEffect, useState } from 'react';
import { useLoading } from '@/shared/context/UIContextProvider';
import { useAlert } from '@/contexts/Alert/AlertContext';
import { getUnitsByProjectId } from '@/shared/data/data_connector';
import { StatusBar } from './StatusBar';
import BuildingModel from '../BuildingModel/BuildingModel';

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
};

export function ProjectCard({
  projectId,
  buildingId,
  building,
  name,
  address,
  stats,
  width,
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
  // return (
  //   <BuildingModel
  //     building={building}
  //     units={units}
  //     expandedStatus={[] as LeaseLifecycle[]}
  //     subStatus={null}
  //     analyzingFilter={AnalyzingFilter.None}
  //     selectedUnitIds={[]}
  //     onSelectUnit={() => {}}
  //     onHoverUnit={() => {}}
  //     disableMouseInteraction
  //   />
  // );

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
            <Stack alignItems="center" width="100%">
              <BuildingModel
                building={building}
                units={units}
                expandedStatus={[] as LeaseLifecycle[]}
                subStatus={null}
                analyzingFilter={AnalyzingFilter.None}
                selectedUnitIds={[]}
                onSelectUnit={() => {}}
                onHoverUnit={() => {}}
                disableMouseInteraction
              />
            </Stack>
          </CardMedia>
        </Link>
      </Stack>

      <Stack gap="8px">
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
        {Object.values(LeaseLifecycle).map((status) => (
          <StatusBar
            key={status}
            status={status}
            units={stats[status].units}
            percentage={stats[status].percentage}
          />
        ))}
      </Stack>
    </Card>
  );
}
