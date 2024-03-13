import { Stack } from '@mui/material';

import { BaseCard } from '@/components/shared/Card/BaseCard';

import { LeaseLifecycle } from '@/shared/enums';

import { PortfolioHighlightCard } from '../PortfolioHighlightCard';
import OcupancyStatusCard from './OccupancyStatusCard';
import OccupancyVacancyCard from './OccupancyVacancyCard';

export type PortfolioOccupancyCardProps = {
  type?: string;
};

export default function PortfolioOccupancyCard({
  type,
}: PortfolioOccupancyCardProps) {
  return (
    <PortfolioHighlightCard
      title="Occupancy"
      rightWidget="80%"
      type={type || ''}
    >
      <Stack direction="row" gap="16px" className="w-full">
        <Stack direction="row" gap="16px" className="!w-[161px]">
          <OccupancyVacancyCard />
        </Stack>

        <Stack direction="row" gap="16px" className="w-[180px]">
          <BaseCard className="flex h-[143px] w-full flex-col gap-12 p-10 pt-8">
            {Object.values(LeaseLifecycle).map((v) => (
              <OcupancyStatusCard status={v} key={v as string} />
            ))}
          </BaseCard>
        </Stack>
      </Stack>
    </PortfolioHighlightCard>
  );
}
