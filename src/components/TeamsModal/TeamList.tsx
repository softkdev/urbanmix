import { useEffect, useMemo, useState } from 'react';

import { Stack, Typography } from '@mui/material';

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

import { TeamItem } from './TeamItem';
import { NewTeamForm } from './NewTeamForm';

export function TeamList() {
  const { showAlert } = useAlert();
  const { createLoading } = useLoading();
  const { userData } = useAuth();

  const [teams, setTeams] = useState<Team[]>([]);
  const [users, setUsers] = useState<UserData[]>([]);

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
  };

  const handleRemoveUser = (teamName: string, email: string) => {
    const selectedTeam = teams.find((item) => item.name === teamName);

    if (selectedTeam) {
      handleChangeTeams({
        ...selectedTeam,
        users: selectedTeam.users.filter((user) => user.email !== email),
      });
    }
  };

  const handleAddUser = (teamName: string, teamUser: TeamUser) => {
    const selectedTeam = teams.find((item) => item.name === teamName);

    if (selectedTeam) {
      handleChangeTeams({
        ...selectedTeam,
        users: [...selectedTeam.users, teamUser],
      });
    }
  };

  const teamNamesMap = useMemo(() => {
    const tempTeamNamesMap: Record<string, boolean> = {};
    teams.forEach((item) => {
      tempTeamNamesMap[item.name] = true;
    });

    return tempTeamNamesMap;
  }, [teams]);

  const filteredTeams = useMemo(() => {
    if (!userData) {
      return [];
    }

    if (UserRole[userData.role as keyof typeof UserRole] === UserRole.ADMIN) {
      return teams;
    }

    return teams.filter((team) => {
      const exists = team.users.find((item) => item.email === userData.email);

      return exists;
    });
  }, [teams, userData]);

  return (
    <Stack className="h-[400px] overflow-y-auto py-6" gap="5px">
      {filteredTeams.length === 0 ? (
        <Typography variant="body2" className="p-20">
          You are not included any team
        </Typography>
      ) : null}

      {filteredTeams.map((team) => (
        <TeamItem
          key={team.name}
          team={team}
          users={users}
          onRemoveUser={handleRemoveUser}
          onAddUser={handleAddUser}
        />
      ))}

      {userData &&
      UserRole[userData.role as keyof typeof UserRole] === UserRole.ADMIN ? (
        <NewTeamForm onAdd={handleChangeTeams} teamNames={teamNamesMap} />
      ) : null}
    </Stack>
  );
}
