import { Stack, Typography } from '@mui/material';

import { Column } from '../config';
import { TableColors } from './types';

type LeaseLifecycleTableHeaderProps = {
  colors: TableColors;
  columns: Column[];
};

const LeaseLifecycleTableHeader = ({
  colors,
  columns,
}: LeaseLifecycleTableHeaderProps) => {
  return (
    <Stack
      direction="row"
      className="absolute -top-[24px] left-[-250px] z-[-1] h-[24px] rounded-full pl-[240px]"
      alignItems="center"
      sx={{ background: colors.headerBackground }}
    >
      {columns.map((item, index) => (
        <div
          key={item.id}
          style={{
            borderRight:
              index < columns.length - 1 ? `solid 3px ${colors.splitor}` : '',
            boxSizing: 'content-box',
          }}
        >
          <Typography
            key={item.id}
            variant="captionMedium"
            component="div"
            className="py-2 text-center leading-[8px] text-white"
            sx={{
              width: `${item.width}px`,
            }}
          >
            {item.label}
          </Typography>
        </div>
      ))}
    </Stack>
  );
};

export default LeaseLifecycleTableHeader;
