import { Popper } from '@mui/material';

export function MainAppUserInfoDropdown() {
  return (
    <>
      <div className="flex h-36 w-[62px] justify-end rounded-lg border-white border-opacity-5 bg-black p-4">
        <div className="flex h-full flex-grow items-center justify-center">
          <img src={arrowDownIconSrc} alt="arrow" width={10} />
        </div>
        <div className="bg-prounded-sm rounded bg-purple-400">
          <img src={avatarIconSrc} color="white" alt="avatar" width={29} />
        </div>
      </div>
      <Popper id={id} open={open} anchorEl={anchorEl}>
        <Box sx={{ border: 1, p: 1, bgcolor: 'background.paper' }}>
          The content of the Popper.
        </Box>
      </Popper>
    </>
  );
}
