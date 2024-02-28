import { Stack, Typography } from '@mui/material';

import AppIcon from '@/components/shared/AppIcon/AppIcon';
import { SearchInput } from '@/components/shared/Inputs/SearchInput';

import MainAppUserInfo from '@/components/MainAppUserInfo/MainAppUserInfo';
import { MainAppLogo } from '@/components/MainAppLogo/MainAppLogo';

export function MainAppHeader() {
  return (
    <Stack
      direction="row"
      alignItems="center"
      justifyContent="space-between"
      className="h-[62px] w-full border-b border-white border-opacity-10 bg-white bg-opacity-5 px-24"
    >
      <MainAppLogo />

      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        gap="24px"
      >
        <Stack direction="row" alignItems="center" gap="8px">
          <AppIcon name="calendar" width={17} />
          <Typography variant="caption" className="text-white text-opacity-60">
            14 Feb 2024
          </Typography>
        </Stack>

        <SearchInput placeholder="Search for projects, units, teams" />

        <MainAppUserInfo />
      </Stack>
    </Stack>
  );
}
