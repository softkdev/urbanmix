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
        className="h-36 gap-8 rounded-lg border-white border-opacity-5 px-8 py-4"
        sx={{
          background: `linear-gradient(0deg, rgba(255, 255, 255, 0.02) 0%, rgba(255, 255, 255, 0.02) 100%), #0A0E15 !important`,
        }}
        disableRipple
      >
        <AppIcon name="arrowDown" width={10} />
        <div className="rounded bg-purple-400">
          <AppIcon name="avatar" width={29} />
        </div>
      </ButtonBase>
      <Popper open={open} anchorEl={anchorEl}>
        <Paper
          variant="outlined"
          sx={{
            background:
              'linear-gradient(0deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.05) 100%), #0A0E15',
          }}
        >
          <MainAppUserInfo />
        </Paper>
      </Popper>
    </>
  );
}
