import { LinearProgress, Stack, Typography } from '@mui/material';

import { LeaseLifecycle } from '@/shared/enums';
import { colorsByLeaseLifecycle } from '@/components/LeaseLifecycleBar/LeaseStatusItem';

type UnitStatusProps = {
  variant: LeaseLifecycle;
  percentage: number;
};

const UnitStatus = ({ variant, percentage }: UnitStatusProps) => {
  return (
    <Stack
      direction="row"
      alignItems="center"
      justifyContent="space-between"
      gap="10px"
      className="px-10"
    >
      <div className="w-[50px]">
        <LinearProgress
          variant="determinate"
          value={percentage}
          sx={{
            '& > .MuiLinearProgress-bar': {
              background: colorsByLeaseLifecycle[variant],
            },
            '&': {
              background: 'rgba(255, 255, 255, 0.5)',
            },
          }}
          className="h-[12px]"
        />
      </div>
      <Typography variant="captionMedium" className="text-white">
        {percentage}%
      </Typography>
    </Stack>
  );
};

export default UnitStatus;
