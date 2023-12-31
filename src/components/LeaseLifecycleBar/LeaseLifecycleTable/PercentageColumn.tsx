import { LinearProgress, Stack, Typography } from '@mui/material';

import { TableColors } from './types';
import { Column } from '../config';

type PercentageColumnProps = {
  colors: TableColors;
  percentage: number;
  column: Column;
};

const PercentageColumn = ({
  colors,
  percentage,
  column,
}: PercentageColumnProps) => {
  return (
    <Stack
      direction="row"
      alignItems="center"
      justifyContent="space-between"
      gap="10px"
      className="px-10"
      sx={{ width: column.width }}
    >
      <div className="w-[50px]">
        <LinearProgress
          variant="determinate"
          value={percentage}
          sx={{
            '& > .MuiLinearProgress-bar': {
              background: colors.main,
            },

            background: colors.background,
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

export default PercentageColumn;
