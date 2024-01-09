import { Stack, Button } from '@mui/material';
import {
  LeaseLifecycle,
  NoticeSubState,
  InspectSubState,
  LeaseSubState,
  TurnoverSubState,
} from '@/shared/enums';
import {
  bgColorsByLeaseLifecycle,
  colorsByLeaseLifecycle,
} from './LeaseStatusItem';

type SubMenuItemProps = {
  variant: LeaseLifecycle;
  value: NoticeSubState | InspectSubState | TurnoverSubState | LeaseSubState;
  colored?: boolean;
  onClick(
    selected: LeaseLifecycle,
    subMenu?:
      | NoticeSubState
      | InspectSubState
      | TurnoverSubState
      | LeaseSubState
  ): void;
};

const SubMenuItem = ({
  variant,
  value,
  colored,
  onClick,
}: SubMenuItemProps) => {
  return (
    <Stack direction="row" alignItems="center" className="relative">
      <Button
        variant="text"
        onClick={() => onClick(variant, value)}
        className="!h-[20px] min-w-[220px] justify-start rounded-full pl-[40px] text-[12px] !leading-[20px] text-white !outline-none"
        sx={{
          '&:hover': {
            background: bgColorsByLeaseLifecycle[variant],
            color: 'white',
          },
          '&:focus': {
            color: 'white',
          },
        }}
      >
        {value}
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
