import { Typography, Stack } from '@mui/material';

type ProjectStatusItemProps = {
  points: number;
  type: string;
  percentage: number;
  color: string;
};

const ProjectStatusItem = ({
  points,
  type,
  percentage,
  color,
}: ProjectStatusItemProps) => {
  return (
    <Stack direction="row" alignItems="center" gap="4px">
      <div
        className="h-14 w-14 rounded-full"
        style={{ backgroundColor: color }}
      />
      <Typography
        variant="caption2"
        className="text-white"
      >{`${points} ${type} | ${percentage}%`}</Typography>
    </Stack>
  );
};

export default ProjectStatusItem;
