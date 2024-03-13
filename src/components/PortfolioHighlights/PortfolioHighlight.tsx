import { Stack } from '@mui/material';

import PortfolioOverviewCard from './PortfolioOverview/PortfolioOverviewCard';
import PortfolioOccupancyCard from './PortfolioOccupancy/PortfolioOccupancyCard';
import PortfolioActionCard from './PortfolioAction/PortfolioActionCard';

export type PortfolioHighlightProps = {
  type?: string;
};

export function PortfolioHighlight({ type }: PortfolioHighlightProps) {
  return (
    <Stack direction="row" gap="18px" className="w-full">
      <Stack direction="row" className="flex-1">
        <PortfolioOverviewCard type={type} />
      </Stack>

      <Stack direction="row" className="w-fit">
        <PortfolioOccupancyCard type={type} />
      </Stack>

      <Stack direction="row" className="flex-1">
        <PortfolioActionCard type={type} />
      </Stack>
    </Stack>
  );
}
