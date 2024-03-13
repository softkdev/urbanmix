import { Stack, Typography } from '@mui/material';

import AppIcon from '@/components/shared/AppIcon/AppIcon';
import { BaseCard } from '@/components/shared/Card/BaseCard';

export default function OccupancyVacancyCard() {
  return (
    <BaseCard className="flex h-[143px] w-full !items-center justify-center p-[10px]">
      <Stack
        direction="column"
        justifyContent="center"
        alignItems="center"
        className="h-fit"
      >
        <Typography
          variant="h3"
          className="font-semibold text-white"
          align="center"
        >
          ~102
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
          <AppIcon name="trending" /> 8%
        </Typography>
        <Typography
          variant="caption2"
          className="text-center text-stone-400/80"
        >
          vs. last year
        </Typography>
      </Stack>
    </BaseCard>
  );
}
