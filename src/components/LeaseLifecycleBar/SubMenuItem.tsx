import { Stack, Button } from '@mui/material';
import { InspectSubState, LeaseLifecycle } from '@/shared/enums';
import {
  bgColorsByLeaseLifecycle,
  colorsByLeaseLifecycle,
} from './LeaseStatusItem';

type SubMenuItemProps<T> = {
  variant: LeaseLifecycle;
  value: T;
  colored?: boolean;
  selected?: boolean;
  onClick(subMenu: T, menu?: LeaseLifecycle): void;
};

const SubMenuItem = <T extends string>({
  variant,
  value,
  colored,
  selected,
  onClick,
}: SubMenuItemProps<T>) => {
  return (
    <Stack direction="row" alignItems="center" className="relative">
      <Button
        variant="text"
        onClick={() => onClick(value, variant)}
        className="!h-[20px] min-w-[240px] justify-start rounded-full pl-[50px] text-[12px] !leading-[20px] text-white !outline-none"
        sx={{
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
        {value === InspectSubState.AssignGC ? 'Assign Team' : value}
      </Button>
      <div
        className="absolute ml-[6px] h-14 w-14 rounded-full"
        style={{
          background: colored ? colorsByLeaseLifecycle[variant] : 'black',
          border: colored ? 'none' : '2px solid #6F79A6',
        }}
      />
    </Stack>
  );
};

export default SubMenuItem;
