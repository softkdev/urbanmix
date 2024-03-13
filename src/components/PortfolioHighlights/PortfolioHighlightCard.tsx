import { Stack, Typography } from '@mui/material';

import { twMerge } from 'tailwind-merge';
import { BaseCard } from '../shared/Card/BaseCard';

type PortfolioHighlightCardProps = {
  title: React.ReactNode | string;
  rightWidget: React.ReactNode | string;
  children: React.ReactNode;
  type?: string;
};

export const PortfolioHighlightCard = ({
  title,
  rightWidget,
  children,
  type,
}: PortfolioHighlightCardProps) => {
  return (
    <Stack direction="row" gap="18px" className="w-full">
      <BaseCard
        className={twMerge(
          'flex w-full rounded-[10px] px-[16px] py-[14px]',
          type ? '!rounded-t-none' : ''
        )}
      >
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
        >
          <Typography
            variant="body2Medium"
            className="font-semibold text-white"
          >
            {title}
          </Typography>
          {typeof rightWidget === 'string' ? (
            <Typography
              variant="caption"
              className="text-base font-normal leading-[14px] tracking-tight text-stone-200/80"
            >
              {rightWidget}
            </Typography>
          ) : (
            rightWidget
          )}
        </Stack>
        <Stack direction="row" gap="16px" className="mt-[16px] w-full">
          {children}
        </Stack>
      </BaseCard>
    </Stack>
  );
};
