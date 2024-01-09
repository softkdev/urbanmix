import { FC } from 'react';
import { Typography } from '@mui/material';
import AppIcon, { iconTypes } from '@/components/shared/AppIcon/AppIcon';

type Props = {
  item: {
    title: string;
    value: string;
    icon?: keyof typeof iconTypes;
  };
};

const AvgDataCard: FC<Props> = ({ item }) => {
  return (
    <div className="flex shrink-0 grow items-center rounded-full bg-black px-15 py-5">
      {item.icon && <AppIcon name={item.icon} />}
      <Typography variant="body2Medium" className="text-waterloo">
        {item.title} Avg:
      </Typography>
      &nbsp;
      <Typography variant="body2Medium" className="text-white">
        {item.value}
      </Typography>
    </div>
  );
};

export default AvgDataCard;
