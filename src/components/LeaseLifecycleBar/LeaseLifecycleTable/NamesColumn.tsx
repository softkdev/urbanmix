import { Avatar, Stack } from '@mui/material';

import { TableColors } from './types';
import { Column } from '../config';

type NamesColumnProps = {
  colors: TableColors;
  names: string[];
  column: Column;
};

const NamesColumn = ({ names, colors, column }: NamesColumnProps) => {
  return (
    <Stack
      direction="row"
      justifyContent="center"
      alignItems="center"
      gap="5px"
      sx={{ width: column.width }}
    >
      {names.map((item) => (
        <Avatar
          key={item}
          sx={{
            width: 15,
            height: 15,
            background: 'white',
            color: colors.main,
            fontSize: '12px',
          }}
        >
          {item}
        </Avatar>
      ))}
    </Stack>
  );
};

export default NamesColumn;
