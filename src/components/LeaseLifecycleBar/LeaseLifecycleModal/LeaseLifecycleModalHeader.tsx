import { BuildingIcon } from '@/components/shared/Icons/BuildingIcon';
import { Stack, Typography } from '@mui/material';
import dayjs from 'dayjs';

export type LeaseLifecycleModalHeaderProps = {
  title: string;
  unitName: string;
  color: string;
  street: string;
  city: string;
  zipCode: string;
  agentName: string;
  date: Date;
};

export function LeaseLifecycleModalHeader({
  title,
  unitName,
  color,
  street,
  city,
  zipCode,
  agentName,
  date,
}: LeaseLifecycleModalHeaderProps) {
  return (
    <Stack
      className="rounded-2xl p-[12px]"
      sx={{ backgroundImage: `linear-gradient(${color} 0%, black 90%)` }}
    >
      <Stack
        direction="row"
        alignItems="flex-start"
        justifyContent="space-between"
      >
        <BuildingIcon sx={{ fontSize: 52 }} viewBox="0 0 36 36" />
        <Stack alignItems="flex-end">
          <Typography variant="h4" className="uppercase" color="text.white">
            {title}
          </Typography>
          <Typography variant="h4" className="uppercase" color="text.white">
            UNIT: {unitName}
          </Typography>
        </Stack>
      </Stack>

      <Stack
        direction="row"
        alignItems="flex-start"
        justifyContent="space-between"
      >
        <Stack alignItems="flex-start">
          <Typography variant="caption2" className="text-[#eee]">
            {street}
          </Typography>
          <Typography variant="caption2" className="text-[#eee]">
            {city}, {zipCode}
          </Typography>
        </Stack>
        <Stack alignItems="flex-end">
          <Typography variant="caption2" className="text-[#eee]">
            Agent: {agentName}
          </Typography>
          <Typography variant="caption2" className="text-[#eee]">
            Date: {dayjs(date).format('DD.MM.YYYY')}
          </Typography>
        </Stack>
      </Stack>
    </Stack>
  );
}
