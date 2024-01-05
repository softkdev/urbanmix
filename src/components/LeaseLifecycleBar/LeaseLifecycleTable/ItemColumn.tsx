import { Tooltip, Typography } from '@mui/material';

import { Column } from '../config';

type ItemColumnProps = {
  text: string;
  column: Column;
};

const ItemColumn = ({ text, column }: ItemColumnProps) => {
  return (
    <Tooltip title={text}>
      <Typography
        variant="captionMedium"
        component="div"
        className="truncate px-10 py-2 text-center leading-[8px] text-white"
        sx={{
          color: 'white',
          width: column.width,
        }}
      >
        {text}
      </Typography>
    </Tooltip>
  );
};

export default ItemColumn;
