import { Popover, Stack, Typography } from '@mui/material';

import { TeamList } from './TeamList';

export type TeamModalProps = {
  open: boolean;
  anchorEl: HTMLElement | null;
  onClose(): void;
};

export function TeamsModal({ open, anchorEl, onClose }: TeamModalProps) {
  return (
    <Popover
      open={open}
      onClose={onClose}
      anchorEl={anchorEl}
      anchorOrigin={{
        vertical: 'top',
        horizontal: 'right',
      }}
      transformOrigin={{
        vertical: 'bottom',
        horizontal: 'left',
      }}
      slotProps={{
        paper: {
          className: 'bg-black !border-none shadow-none !-translate-y-[100px]',
        },
      }}
    >
      <Stack
        className="m-[3px] min-w-[350px] !rounded-2xl border-[5px] border-[#38384A] p-[5px]"
        gap="5px"
      >
        <Stack
          className="rounded-2xl p-[12px]"
          sx={{ backgroundImage: `linear-gradient(#38384A 0%, black 90%)` }}
        >
          <Typography variant="h4" className="uppercase" color="text.white">
            Teams
          </Typography>
        </Stack>
        <TeamList />
      </Stack>
    </Popover>
  );
}
