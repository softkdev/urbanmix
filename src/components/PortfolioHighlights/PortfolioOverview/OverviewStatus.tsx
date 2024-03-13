import { Typography } from '@mui/material';
import { BaseCard } from '../../shared/Card/BaseCard';

type OverViewStatusProps = {
  value: number;
  units: string;
};

export default function OverviewStatus({ value, units }: OverViewStatusProps) {
  return (
    <BaseCard className="flex h-[64px] w-full flex-col items-center p-[10px]">
      <Typography
        variant="h3"
        className="!p-0 text-center leading-none text-white"
      >
        {value}
      </Typography>
      <Typography
        variant="caption2"
        className="mt-[5px] flex w-full justify-center p-0 text-center text-gray-200/80"
        align="center"
      >
        {units}
      </Typography>
    </BaseCard>
  );
}
