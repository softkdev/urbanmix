import { Link } from 'react-router-dom';
import { Typography, Card, CardMedia, Stack } from '@mui/material';

import { LeaseLifecycle } from '@/shared/enums';

import { StatusBar } from './StatusBar';

export type ProjectCardProps = {
  projectId: string;
  buildingId: number;
  name: string;
  buildingImage: string;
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
  name,
  buildingImage,
  address,
  stats,
  width,
}: ProjectCardProps) {
  return (
    <Card
      variant="elevation"
      elevation={0}
      className="min-w-[318px] bg-white bg-opacity-5 p-18"
      style={{ width: `${width}px` }}
    >
      <Stack gap="16px">
        <Link to={`/projects/${projectId}/${buildingId}/`}>
          <CardMedia
            component="img"
            className="center flex h-[294px] w-full cursor-pointer rounded-md bg-white bg-opacity-10 object-contain p-24"
            height="140"
            image={buildingImage}
            alt="green iguana"
          />
        </Link>

        <Stack gap="8px">
          <Typography variant="h4" className="font-semibold text-stone-200">
            {name}
          </Typography>
          <Typography variant="body2" className="text-blue-500">
            {address}
          </Typography>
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
      </Stack>
    </Card>
  );
}
