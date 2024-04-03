import { useState, useCallback } from 'react';
import { Avatar, Button, Typography, Stack } from '@mui/material';
import Diversity1OutlinedIcon from '@mui/icons-material/Diversity1Outlined';

import { TeamsModal } from '@/components/TeamsModal/TeamsModal';

import { useAuth } from '@/shared/context/AuthProvider';

const MainAppUserInfo = () => {
  const { userData, signOut } = useAuth();
  const [openTeamModal, setOpenTeamModal] = useState(false);

  const handleOpenTeamModal = useCallback(() => {
    setOpenTeamModal(true);
  }, []);

  const handleCloseTeamModal = useCallback(() => {
    setOpenTeamModal(false);
  }, []);

  return (
    <>
      <Stack className="p-8 pb-12 pr-16">
        <Stack direction="row" alignItems="flex-start" gap="12px">
          <Avatar variant="square" className="rounded-md !bg-[#B67BFF]" />

          <Stack gap="8px">
            <Stack>
              <Typography variant="caption" className="text-stone-200">
                {userData?.fullName}
              </Typography>
              <Typography variant="caption2" className="text-stone-200/80">
                {userData?.email}
              </Typography>
            </Stack>

            {userData?.isDev ? (
              <Button
                variant="outlined"
                onClick={handleOpenTeamModal}
                className="w-fit"
                color="primary"
                sx={{
                  color: '#E6E3E3CC !important',
                  borderColor: '#E6E3E3CC !important',
                  lineHeight: '14px',
                  '&:hover, &:focus': {
                    color: '#CD3185 !important',
                    borderColor: '#CD3185 !important',
                    outline: 'none',
                  },
                }}
                startIcon={<Diversity1OutlinedIcon className="text-lg" />}
              >
                Manage Teams
              </Button>
            ) : null}

            <Button
              variant="outlined"
              onClick={signOut}
              className="w-fit"
              color="primary"
              sx={{
                color: '#E6E3E3CC !important',
                borderColor: '#E6E3E3CC !important',
                lineHeight: '14px',
                '&:hover, &:focus': {
                  color: '#CD3185 !important',
                  borderColor: '#CD3185 !important',
                  outline: 'none',
                },
              }}
            >
              Log Out
            </Button>
          </Stack>
        </Stack>
      </Stack>
      <TeamsModal open={openTeamModal} onClose={handleCloseTeamModal} />
    </>
  );
};

export default MainAppUserInfo;
