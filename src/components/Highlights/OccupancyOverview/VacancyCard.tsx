import { Typography, Stack } from '@mui/material';

import AppIcon from '@/components/shared/AppIcon/AppIcon';

export type VacancyCardProps = {
  vacancyDays: number;
  compare: number;
};

export default function VacancyCard({
  vacancyDays,
  compare,
}: VacancyCardProps) {
  return (
    <Stack
      alignItems="center"
      justifyContent="center"
      className="h-[155px] w-[160px] rounded-lg bg-white/[0.08] p-10"
    >
      <Typography variant="h3" className="text-stone-200" align="center">
        ~{vacancyDays}
      </Typography>
      <Typography
        variant="caption2"
        className="text-center leading-[18px] tracking-tight text-stone-200/80"
      >
        Days of Vacancy
      </Typography>
      <Typography
        variant="caption2"
        className="mt-[10px] flex items-center gap-[4px] text-center text-stone-400/80"
      >
        <AppIcon name="trending" /> {compare}%
      </Typography>
      <Typography variant="caption2" className="text-center text-stone-400/80">
        vs. last year
      </Typography>
    </Stack>
  );
}
