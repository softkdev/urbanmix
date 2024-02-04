import { useState, SyntheticEvent } from 'react';

import {
  Button,
  Stack,
  FormControl,
  Select,
  MenuItem,
  InputBase,
  Typography,
} from '@mui/material';
import { SelectChangeEvent } from '@mui/material/Select';

import { TeamUser } from '@/shared/interfaces/Project';

import { Autocomplete } from '@/components/shared/Autocomplete/Autocomplete';
import { ConfirmButtons } from '../shared/ConfirmButtons/ConfirmButtons';

export type NewUserFormProps = {
  users: UserData[];
  onAdd(teamUser: TeamUser): void;
};

export function NewUserForm({ users, onAdd }: NewUserFormProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [user, setUser] = useState<UserData | null>(null);
  const [role, setRole] = useState<'DM' | 'EX'>('DM');

  const handleSetEditing = () => {
    setIsEditing(true);
  };

  const handleCancelEditing = () => {
    setIsEditing(false);
    setUser(null);
    setRole('DM');
  };

  const handleChangeUser = (
    _event: SyntheticEvent<Element, Event>,
    value: UserData | null
  ) => {
    setUser(value);
  };

  const handleAddUser = () => {
    if (!user) {
      return;
    }

    onAdd({
      name: user.fullName,
      email: user.email,
      role,
    });

    handleCancelEditing();
  };

  const handleChangeRole = (e: SelectChangeEvent) => {
    setRole(e.target.value as 'DM' | 'EX');
  };

  return !isEditing ? (
    <Button onClick={handleSetEditing}>Add New User</Button>
  ) : (
    <Stack gap="5px" className="py-6">
      <Typography variant="caption2" className="text-white">
        User
      </Typography>
      <Autocomplete
        value={user}
        onChange={handleChangeUser}
        options={users}
        getOptionLabel={(item) => `${item.fullName} ( ${item.email} )`}
        fullWidth
      />
      <FormControl fullWidth>
        <Typography variant="caption2" className="text-white">
          Role
        </Typography>
        <Select
          labelId="userTeamRoleLabel"
          value={role}
          onChange={handleChangeRole}
          input={
            <InputBase className="rounded-md border border-white p-4 text-[13px] text-white" />
          }
        >
          <MenuItem value="DM">DM</MenuItem>
          <MenuItem value="EX">EX</MenuItem>
        </Select>
      </FormControl>
      <ConfirmButtons
        confirm={{
          label: 'Confirm',
          onClick: handleAddUser,
          disabled: user === null,
        }}
        cancel={{
          label: 'Cancel',
          onClick: handleCancelEditing,
        }}
      />
    </Stack>
  );
}
