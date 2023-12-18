import { Typography } from '@mui/material';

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
    <div className="flex flex-row gap-4 items-center">
      <div
        className="rounded-full w-14 h-14"
        style={{ backgroundColor: color }}
      />
      <Typography
        variant="caption2"
        className="text-white"
      >{`${points} ${type} | ${percentage}%`}</Typography>
    </div>
  );
};

export default ProjectStatusItem;
