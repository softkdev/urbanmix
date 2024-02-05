import { ReactNode, useRef, useState, useEffect } from 'react';
import { Stack, Popover } from '@mui/material';

import { LeaseLifecycle } from '@/shared/enums';
import { hexToRgb } from '@/helpers/common';

import { colorsByLeaseLifecycle } from '../LeaseStatusItem';

export type LeaseLifecycleModalContainerProps = {
  anchorPosition: { left: number; top: number };
  state: LeaseLifecycle;
  open: boolean;
  onClose(): void;
  headComponent: ReactNode;
  actionComponent?: ReactNode;
  children?: ReactNode;
};

export function LeaseLifecycleModalContainer({
  state,
  anchorPosition,
  open,
  onClose,
  headComponent,
  actionComponent,
  children,
}: LeaseLifecycleModalContainerProps) {
  const ref = useRef<HTMLDivElement>(null);

  const [reCalcedPosition, setReCalcedPosition] = useState<{
    left: number;
    top: number;
  }>({ left: 0, top: 0 });
  const [mode, setMode] = useState<'standard' | 'full'>('standard');

  useEffect(() => {
    if (!open) {
      return;
    }

    if (!ref.current) {
      setReCalcedPosition(anchorPosition);
      setMode('standard');
      return;
    }

    const height = ref.current.offsetHeight;
    const windowHeight = window.innerHeight;

    if (
      height + 300 > windowHeight ||
      reCalcedPosition.top - height / 2 < 100
    ) {
      setReCalcedPosition({
        left: anchorPosition.left + 60,
        top: 95,
      });
      setMode('full');
    } else {
      setReCalcedPosition({
        left: anchorPosition.left + 60,
        top: anchorPosition.top,
      });
      setMode('standard');
    }
  }, [anchorPosition, open, reCalcedPosition.top]);

  const rgb = hexToRgb(colorsByLeaseLifecycle[state]);
  const borderColor = rgb
    ? `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.4)`
    : 'transparent';

  return (
    <Popover
      open={open}
      anchorReference="anchorPosition"
      anchorPosition={reCalcedPosition}
      onClose={onClose}
      anchorOrigin={{
        vertical: mode === 'standard' ? 'center' : 'top',
        horizontal: 'left',
      }}
      transformOrigin={{
        vertical: mode === 'standard' ? 'center' : 'top',
        horizontal: 'left',
      }}
      slotProps={{
        paper: {
          className: 'bg-transparent !border-none',
        },
      }}
    >
      <Stack
        ref={ref}
        className="m-[3px] min-w-[287px] !rounded-[15px] bg-black"
        sx={{
          border: `5px solid ${borderColor}!important`,
        }}
      >
        <Stack
          className="rounded-[8px] p-[21px]"
          sx={{
            backgroundImage: `linear-gradient(180deg, ${colorsByLeaseLifecycle[state]} 0%, rgba(73, 79, 111, 0.00) 100%)`,
          }}
        >
          {headComponent}
        </Stack>
        <Stack
          gap="24px"
          className="max-h-[calc(100vh-335px)] overflow-y-auto p-[21px]"
        >
          {children}
        </Stack>
        <div className="p-[21px]">{actionComponent}</div>
      </Stack>
    </Popover>
  );
}
