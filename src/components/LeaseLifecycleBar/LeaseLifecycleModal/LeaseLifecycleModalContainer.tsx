import { ReactNode } from 'react';
import { Stack, Popover, Popper } from '@mui/material';

import { LeaseLifecycle } from '@/shared/enums';
import { SubStateType } from '@/components/LeaseLifecycleBar/config';
import { hexToRgb } from '@/helpers/common';

import { LeaseLifecycleModalHeader } from './LeaseLifecycleModalHeader';
import { colorsByLeaseLifecycle } from '../LeaseStatusItem';

export type LeaseLifecycleModalContainerProps = {
  variant?: 'popover' | 'popper';
  state: LeaseLifecycle;
  subState: SubStateType;
  unitName: string;
  open: boolean;
  anchorEl: HTMLElement | null;
  onClose(): void;
  children?: ReactNode;
};

export function LeaseLifecycleModalContainer({
  variant = 'popover',
  state,
  subState,
  unitName,
  open,
  anchorEl,
  onClose,
  children,
}: LeaseLifecycleModalContainerProps) {
  const rgb = hexToRgb(colorsByLeaseLifecycle[state]);
  const borderColor = rgb
    ? `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.4)`
    : 'transparent';

  if (variant === 'popper') {
    return (
      <Popper
        open={open}
        anchorEl={anchorEl}
        placement="right"
        sx={{ zIndex: 1200 }}
      >
        <Stack
          className="m-[3px] w-[370px] !rounded-2xl bg-black p-[5px]"
          sx={{
            border: `5px solid ${borderColor}!important`,
            overflowY: 'auto',
            maxHeight: '600px',
          }}
          gap="24px"
        >
          <LeaseLifecycleModalHeader
            title={subState}
            unitName={unitName}
            color={colorsByLeaseLifecycle[state]}
            street="656 St Marcos Ave"
            city="New York"
            zipCode="NY 10030"
            agentName="Haim Moshe"
            date={new Date('01/08/2024')}
          />
          {children}
        </Stack>
      </Popper>
    );
  }

  return (
    <Popover
      open={open}
      anchorEl={anchorEl}
      onClose={onClose}
      anchorOrigin={{
        vertical: 'center',
        horizontal: 'left',
      }}
      transformOrigin={{
        vertical: 'center',
        horizontal: 'left',
      }}
      slotProps={{
        paper: {
          className: 'bg-transparent !border-none',
        },
      }}
    >
      <Stack
        className="m-[3px] w-[370px] !rounded-2xl bg-black p-[5px]"
        sx={{
          border: `5px solid ${borderColor}!important`,
          overflowY: 'auto',
          maxHeight: '600px',
        }}
        gap="24px"
      >
        <LeaseLifecycleModalHeader
          title={subState}
          unitName={unitName}
          color={colorsByLeaseLifecycle[state]}
          street="656 St Marcos Ave"
          city="New York"
          zipCode="NY 10030"
          agentName="Haim Moshe"
          date={new Date('01/08/2024')}
        />
        {children}
      </Stack>
    </Popover>
  );
}
