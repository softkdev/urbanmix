import { Stack, Typography } from '@mui/material';

import { LeaseLifecycle } from '@/shared/enums';

import { columnOrder, labelsMap, widthsMap } from './UnitDetails';

export const bgColorsByLeaseLifecycle: Record<LeaseLifecycle, string> = {
  NOTICE:
    'linear-gradient(90deg, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0.2) 100%)',
  INSPECT:
    'linear-gradient(90deg, rgba(205, 49, 133, 0.8) 0%, rgba(205, 49, 133, 0.2) 100%)',
  TURNOVER:
    'linear-gradient(90deg, rgba(248, 190, 28, 0.8) 0%, rgba(248, 190, 28, 0.2) 100%)',
  LEASE:
    'linear-gradient(90deg, rgba(113, 220, 109, 0.8) 0%, rgba(113, 220, 109, 0.2) 100%)',
  DONE: 'linear-gradient(90deg, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0.2) 100%)',
};

type BuildingDetailsHeaderProps = {
  variant: LeaseLifecycle;
};

const BuildingDetailsHeader = ({ variant }: BuildingDetailsHeaderProps) => {
  return (
    <Stack
      direction="row"
      className="absolute -top-[23px] right-0 z-[-1] h-[24px] rounded-full pl-[228px]"
      alignItems="center"
      sx={{ background: bgColorsByLeaseLifecycle[variant] }}
    >
      {columnOrder.map((item, index) => (
        <Typography
          key={item}
          variant="captionMedium"
          component="div"
          className={` border-[#6F79A6] px-10 py-2 text-center leading-[8px] text-white ${
            index < columnOrder.length - 1 ? 'border-r-[3px]' : ``
          }`}
          sx={{
            width: `${widthsMap[item]}px`,
          }}
        >
          {labelsMap[item]}
        </Typography>
      ))}
    </Stack>
  );
};

export default BuildingDetailsHeader;
