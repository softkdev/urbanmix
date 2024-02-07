import {
  Table,
  TableHead,
  TableBody,
  TableCell,
  TableRow,
  IconButton,
  TableContainer,
} from '@mui/material';
import { DeleteOutline } from '@mui/icons-material';

import { TeamUser } from '@/shared/interfaces/Project';

export type UsersTableProps = {
  users: TeamUser[];
  onRemove(email: string): void;
};

export function UsersTable({ users, onRemove }: UsersTableProps) {
  const handleRemove = (email: string) => {
    if (
      // eslint-disable-next-line no-alert
      !window.confirm(`Are you sure to remove this user?`)
    ) {
      return;
    }

    onRemove(email);
  };

  return (
    <TableContainer sx={{ maxHeight: 440 }}>
      <Table stickyHeader>
        <TableHead>
          <TableRow>
            <TableCell>Email</TableCell>
            <TableCell>Name</TableCell>
            <TableCell>Role</TableCell>
            <TableCell />
          </TableRow>
        </TableHead>
        <TableBody>
          {users.map((user) => (
            <TableRow key={user.email} className="text-[13px]">
              <TableCell>{user.email}</TableCell>
              <TableCell>{user.name}</TableCell>
              <TableCell>{user.role}</TableCell>
              <TableCell align="right">
                <IconButton onClick={() => handleRemove(user.email)}>
                  <DeleteOutline sx={{ color: '#9099BF', fontSize: '18px' }} />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
