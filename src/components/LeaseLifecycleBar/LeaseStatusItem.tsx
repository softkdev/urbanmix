import { Stack, Button } from '@mui/material';
import { LeaseLifecycle } from '@/shared/enums';

export const labelsByLeaseLifecycle: Record<LeaseLifecycle, string> = {
  NOTICE: 'NOTICE',
  INSPECT: 'INSPECT',
  TURNOVER: 'MAKE READY',
  LEASE: 'LEASE',
  DONE: 'OCCUPIED',
};

export const colorsByLeaseLifecycle: Record<LeaseLifecycle, string> = {
  NOTICE: '#C7A3F3',
  INSPECT: '#FF7395',
  TURNOVER: '#F4AB6F',
  LEASE: '#8FD3CD',
  DONE: '#FAFAFA',
};

export const bgColorsEndByLeaseLifeycycle: Record<LeaseLifecycle, string> = {
  NOTICE: 'rgba(255,255,255,0.2)',
  INSPECT: 'rgba(205, 49, 133, 0.2)',
  TURNOVER: 'rgba(248, 190, 28, 0.2)',
  LEASE: 'rgba(113, 220, 109, 0.2)',
  DONE: 'rgba(255,255,255,0.2)',
};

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

type LeaseStatusItemProps = {
  variant: LeaseLifecycle;
  selected?: boolean;
  onClick(selected: LeaseLifecycle): void;
};

const LeaseStatusItem = ({
  variant,
  selected,
  onClick,
}: LeaseStatusItemProps) => {
  return (
    <Stack direction="row" alignItems="center" className="relative">
      <Button
        variant="text"
        onClick={() => onClick(variant)}
        className="!h-[20px] min-w-[220px] justify-start rounded-full pl-[40px] !leading-[20px] !outline-none"
        sx={{
          color: selected ? 'white' : colorsByLeaseLifecycle[variant],
          background: selected
            ? `${bgColorsByLeaseLifecycle[variant]}!important`
            : '',
          '&:hover': {
            background: bgColorsByLeaseLifecycle[variant],
            color: 'white',
          },
          '&:focus': {
            color: 'white',
          },
        }}
      >
        {variant}
      </Button>
      <div
        className="absolute h-25 w-25 rounded-full"
        style={{ background: colorsByLeaseLifecycle[variant] }}
      />
    </Stack>
  );
};

export default LeaseStatusItem;
