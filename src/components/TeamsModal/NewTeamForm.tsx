import { useState, ChangeEventHandler } from 'react';

import { Stack, InputBase } from '@mui/material';

import { Team } from '@/shared/interfaces/Project';

import { ConfirmButtons } from '../shared/ConfirmButtons/ConfirmButtons';

export type NewTeamFormProps = {
  teamNames: Record<string, boolean>;
  onAdd(team: Team): void;
};

export function NewTeamForm({ teamNames, onAdd }: NewTeamFormProps) {
  const [newTeamName, setNewTeamName] = useState('');

  const handleCancelEditing = () => {
    setNewTeamName('');
  };

  const handleChangeTeamName: ChangeEventHandler<HTMLInputElement> = (e) => {
    setNewTeamName(e.target.value);
  };

  const handleAddUser = () => {
    if (newTeamName.trim() === '') {
      return;
    }

    onAdd({
      name: newTeamName,
      users: [],
      projectIds: [],
    });

    handleCancelEditing();
  };

  return (
    <Stack gap="5px">
      <InputBase
        value={newTeamName}
        onChange={handleChangeTeamName}
        className="rounded-md border border-white p-4 text-[13px] text-white"
        fullWidth
      />
      <ConfirmButtons
        confirm={{
          label: 'Confirm',
          onClick: handleAddUser,
          disabled: teamNames[newTeamName] === true,
        }}
        cancel={{
          label: 'Cancel',
          onClick: handleCancelEditing,
        }}
      />
    </Stack>
  );
}
