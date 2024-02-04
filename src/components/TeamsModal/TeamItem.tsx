import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  Stack,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

import { Team, TeamUser } from '@/shared/interfaces/Project';

import { NewUserForm } from './NewUserForm';
import { UsersTable } from './UsersTable';

export type TeamItemProps = {
  team: Team;
  users: UserData[];
  onRemoveUser(teamName: string, email: string): void;
  onAddUser(teamName: string, user: TeamUser): void;
};

export function TeamItem({
  team,
  users,
  onRemoveUser,
  onAddUser,
}: TeamItemProps) {
  const handleAddUser = (teamUser: TeamUser) => {
    onAddUser(team.name, teamUser);
  };

  const handleRemove = (email: string) => {
    if (
      // eslint-disable-next-line no-alert
      !window.confirm(
        `Are you sure to remove this user(${email}) from ${team.name}?`
      )
    ) {
      return;
    }

    onRemoveUser(team.name, email);
  };

  return (
    <Accordion className="!m-0 bg-transparent text-white">
      <AccordionSummary
        className="!min-h-[37px]"
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          borderRadius: '6px',
          padding: '8.5px 12px',
          background: '#2C2A38',
          minHeight: '37px !important',
          '& .MuiAccordionSummary-content': {
            margin: '0 !important',
          },
        }}
        expandIcon={<ExpandMoreIcon className="text-[#9099BF]" />}
      >
        <Typography variant="caption" color="text.white">
          {team.name}
        </Typography>
      </AccordionSummary>
      <AccordionDetails className="p-0 pt-[5px]">
        <Stack gap="5px">
          <UsersTable users={team.users} onRemove={handleRemove} />

          <NewUserForm users={users} onAdd={handleAddUser} />
        </Stack>
      </AccordionDetails>
    </Accordion>
  );
}
