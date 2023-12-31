import { Stack, Button } from '@mui/material';
import { LeaseLifecycle } from '@/shared/enums';
import {
  bgColorsByLeaseLifecycle,
  colorsByLeaseLifecycle,
} from './LeaseStatusItem';
import {
  NoticeSubMenu,
  InspectSubMenu,
  LeaseSubMenu,
  TurnoverSubMenu,
} from './config';

type SubMenuItemProps = {
  variant: LeaseLifecycle;
  value: NoticeSubMenu | InspectSubMenu | TurnoverSubMenu | LeaseSubMenu;
  colored?: boolean;
  onClick(
    selected: LeaseLifecycle,
    subMenu?: NoticeSubMenu | InspectSubMenu | TurnoverSubMenu | LeaseSubMenu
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
