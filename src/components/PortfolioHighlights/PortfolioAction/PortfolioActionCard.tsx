import { Button, Stack, Typography } from '@mui/material';

import { LeaseLifecycle } from '@/shared/enums';
import { BaseCard } from '@/components/shared/Card/BaseCard';

import { PortfolioHighlightCard } from '../PortfolioHighlightCard';
import ActionInfoRow from './ActionInfoRow';

export function TitleAction() {
  return (
    <Stack direction="row" gap="8px" alignItems="center">
      <Typography variant="body2Medium" className="font-semibold text-white">
        Action
      </Typography>
      <div className="flex h-[16px] w-[16px] items-center justify-center rounded-sm bg-rose-600 text-[10px] text-white">
        13
      </div>
    </Stack>
  );
}

export function RightWidget() {
  return (
    <Button
      variant="contained"
      className="!h-[22px] !min-h-[20px] w-[70px] !bg-stone-200/80 text-xs font-medium leading-[14px] tracking-tight !text-gray-950"
    >
      View All
    </Button>
  );
}

export type PortfolioActionCardProps = {
  type?: string;
};

export default function PortfolioActionCard({
  type,
}: PortfolioActionCardProps) {
  return (
    <PortfolioHighlightCard
      title={<TitleAction />}
      rightWidget={<RightWidget />}
      type={type || ''}
    >
      <Stack direction="row" gap="16px" className="w-full">
        <BaseCard className="flex h-[143px] w-full !flex-col">
          <Stack
            direction="column"
            justifyContent="center"
            gap="16px"
            className="p-[18px]"
          >
            {Object.values(LeaseLifecycle).map((v) => (
              <ActionInfoRow key={v as string} type={v} />
            ))}
          </Stack>
        </BaseCard>
      </Stack>
    </PortfolioHighlightCard>
  );
}
