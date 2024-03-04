import { useState, MouseEvent } from 'react';
import { ButtonBase, Popper, Paper } from '@mui/material';

import AppIcon from '@/components/shared/AppIcon/AppIcon';
import MainAppUserInfo from './MainAppUserInfo';

export function MainAppUserInfoDropdown() {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

  const handleClick = (event: MouseEvent<HTMLElement>) => {
    setAnchorEl(anchorEl ? null : event.currentTarget);
  };

  const open = Boolean(anchorEl);

  return (
    <>
      <ButtonBase
        onClick={handleClick}
        className="h-36 gap-8 rounded-lg border border-white border-opacity-5 p-4"
        sx={{
          background: `linear-gradient(0deg, rgba(255, 255, 255, 0.02) 0%, rgba(255, 255, 255, 0.02) 100%), #0A0E15 !important`,
        }}
        disableRipple
      >
        <AppIcon
          name="arrowDown"
          width={16}
          className="pl-2 text-stone-200 text-opacity-80"
        />
        <div className="rounded bg-purple-400">
          <AppIcon name="avatar" fontSize={28} />
        </div>
      </ButtonBase>
      <Popper open={open} anchorEl={anchorEl} placement="bottom-end">
        <Paper
          variant="outlined"
          className="mt-4"
          sx={{
            background: '#161A21',
          }}
        >
          <MainAppUserInfo />
        </Paper>
      </Popper>
    </>
  );
}
