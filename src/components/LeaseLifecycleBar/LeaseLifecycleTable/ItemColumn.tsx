import { Typography } from '@mui/material';

import { Column } from '../config';

type ItemColumnProps = {
  text: string;
  column: Column;
};

const ItemColumn = ({ text, column }: ItemColumnProps) => {
  return (
    <Typography
      variant="captionMedium"
      component="div"
      className="truncates px-10 py-2 text-center leading-[8px] text-white"
      sx={{
        color: 'white',
        width: column.width,
      }}
    >
      {text}
    </Typography>
  );
};

export default ItemColumn;
