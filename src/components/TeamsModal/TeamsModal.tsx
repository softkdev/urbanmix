import { useEffect, useMemo, useState } from 'react';

import { Popover, Stack, Typography, IconButton } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';

import {
  getAllTeams,
  getAllUsers,
  saveTeam,
} from '@/shared/data/data_connector';
import { Team, TeamUser } from '@/shared/interfaces/Project';

import { useAlert } from '@/contexts/Alert/AlertContext';
import { useLoading } from '@/shared/context/UIContextProvider';
import { useAuth } from '@/shared/context/AuthProvider';
import { UserRole } from '@/types/enums';

import { TeamSelector } from './TeamSelector';
import { NewTeamForm } from './NewTeamForm';
import { UsersTable } from './UsersTable';
import { NewUserForm } from './NewUserForm';

export type TeamModalProps = {
  open: boolean;
  anchorEl: HTMLElement | null;
  onClose(): void;
};

export function TeamsModal({ open, anchorEl, onClose }: TeamModalProps) {
  const { showAlert } = useAlert();
  const { createLoading } = useLoading();
  const { userData } = useAuth();

  const [teams, setTeams] = useState<Team[]>([]);
  const [users, setUsers] = useState<UserData[]>([]);
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [filteredTeams, setFilteredTeams] = useState<Team[]>([]);

  const [mode, setMode] = useState<'view' | 'add-new-team'>('view');

  useEffect(() => {
    const loader = createLoading();
    loader.startLoading({ title: 'Loading Users...' });

    getAllUsers().then((value) => {
      loader.stopLoading();

      if (value === null) {
        showAlert('Failed at loading Users', 'error');
        return;
      }

      setUsers(value);
    });
  }, [createLoading, showAlert]);

  useEffect(() => {
    const loader = createLoading();
    loader.startLoading({ title: 'Loading Teams...' });

    getAllTeams().then((value) => {
      loader.stopLoading();

      if (value === null) {
        showAlert('Failed at loading Teams', 'error');
        return;
      }

      setTeams(value);
    });
  }, [createLoading, showAlert]);

  useEffect(() => {
    if (!userData) {
      return;
    }

    let tempTeams: Team[];

    if (UserRole[userData.role as keyof typeof UserRole] === UserRole.ADMIN) {
      tempTeams = teams;
    } else {
      tempTeams = teams.filter((team) => {
        const exists = team.users.find((item) => item.email === userData.email);

        return exists;
      });
    }

    setFilteredTeams(tempTeams);

    if (tempTeams.length > 0) {
      if (selectedTeam) {
        const exists = tempTeams.find(
          (item) => item.name === selectedTeam.name
        );

        if (exists) {
          return;
        }
      }

      setSelectedTeam(tempTeams[0]);
    }
  }, [selectedTeam, teams, userData]);

  const handleChangeTeams = async (newTeam: Team) => {
    let prevState: Team[] = [];

    setTeams((prev) => {
      prevState = prev;

      const exists = prev.find((item) => item.name === newTeam.name);

      if (exists) {
        return [
          ...prev.map((item) => (item.name === newTeam.name ? newTeam : item)),
        ];
      }

      return [...prev, newTeam];
    });

    const loader = createLoading();

    loader.startLoading({ title: 'Saving Team...' });

    const savedTeamId = await saveTeam(newTeam);

    loader.stopLoading();

    if (!savedTeamId) {
      setTeams(prevState);
      showAlert('Error at Updating Team', 'error');
    }

    setMode('view');
    setSelectedTeam(newTeam);
  };

  const handleRemoveUser = (email: string) => {
    if (selectedTeam) {
      handleChangeTeams({
        ...selectedTeam,
        users: selectedTeam.users.filter((user) => user.email !== email),
      });
    }
  };

  const handleAddUser = (teamUser: TeamUser) => {
    if (selectedTeam) {
      handleChangeTeams({
        ...selectedTeam,
        users: [...selectedTeam.users, teamUser],
      });
    }
  };

  const teamNamesMap = useMemo(() => {
    const tempTeamNamesMap: Record<string, boolean> = {};
    teams.forEach((item: Team) => {
      tempTeamNamesMap[item.name] = true;
    });

    return tempTeamNamesMap;
  }, [teams]);

  const handleChangeTeam = (teamName: string) => {
    const exists = teams.find((item) => item.name === teamName);

    if (exists) {
      setSelectedTeam(exists);
    } else {
      setSelectedTeam(null);
    }
  };

  const handleClickAddNewTeam = () => {
    setMode('add-new-team');
  };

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
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          className="rounded-2xl p-[12px]"
          sx={{ backgroundImage: `linear-gradient(#38384A 0%, black 90%)` }}
        >
          <Stack direction="row" alignItems="center" gap="24px">
            <Typography variant="h4" className="uppercase" color="text.white">
              Team -
            </Typography>
            {filteredTeams.length === 1 ? (
              <Typography variant="h4" className="uppercase" color="text.white">
                {filteredTeams[0].name}
              </Typography>
            ) : (
              selectedTeam && (
                <TeamSelector
                  teams={filteredTeams.map((item) => item.name)}
                  value={selectedTeam.name}
                  onChange={handleChangeTeam}
                />
              )
            )}
          </Stack>

          {userData &&
            UserRole[userData.role as keyof typeof UserRole] ===
              UserRole.ADMIN && (
              <IconButton onClick={handleClickAddNewTeam}>
                <AddIcon className="text-white" />
              </IconButton>
            )}
        </Stack>

        {mode === 'add-new-team' && (
          <NewTeamForm teamNames={teamNamesMap} onAdd={handleChangeTeams} />
        )}

        {mode === 'view' && selectedTeam && (
          <Stack gap="5px" alignItems="center">
            {selectedTeam.users?.length ? (
              <UsersTable
                users={selectedTeam.users}
                onRemove={handleRemoveUser}
              />
            ) : (
              <Typography className="mb-8">Team is empty</Typography>
            )}

            <NewUserForm users={users} onAdd={handleAddUser} />
          </Stack>
        )}
      </Stack>
    </Popover>
  );
}
