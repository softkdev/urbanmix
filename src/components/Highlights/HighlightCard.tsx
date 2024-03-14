import { ReactNode } from 'react';
import { Stack, Typography } from '@mui/material';

import { twMerge } from 'tailwind-merge';

type HighlightCardProps = {
  title: ReactNode;
  rightWidget: ReactNode;
  children?: ReactNode;
  className?: string;
};

export const HighlightCard = ({
  title,
  rightWidget,
  children,
  className,
}: HighlightCardProps) => {
  return (
    <Stack
      gap="16px"
      className={twMerge(
        'rounded-[10px] !bg-white !bg-opacity-[0.03] p-16',
        className
      )}
    >
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography
          variant="body2Medium"
          className="font-semibold tracking-[0.4px] text-stone-200"
        >
          {title}
        </Typography>

        {rightWidget}
      </Stack>

      {children}
    </Stack>
  );
};
