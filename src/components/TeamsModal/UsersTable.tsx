import {
  Table,
  TableHead,
  TableBody,
  TableCell,
  TableRow,
  IconButton,
} from '@mui/material';
import { DeleteOutline } from '@mui/icons-material';

import { TeamUser } from '@/shared/interfaces/Project';

export type UsersTableProps = {
  users: TeamUser[];
  onRemove(email: string): void;
};

export function UsersTable({ users, onRemove }: UsersTableProps) {
  return (
    <Table>
      <TableHead>
        <TableRow>
          <TableCell>Email</TableCell>
          <TableCell>Name</TableCell>
          <TableCell />
        </TableRow>
      </TableHead>
      <TableBody>
        {users.map((user) => (
          <TableRow key={user.email} className="text-[13px]">
            <TableCell>{user.email}</TableCell>
            <TableCell>{user.name}</TableCell>
            <TableCell align="right">
              <IconButton onClick={() => onRemove(user.email)}>
                <DeleteOutline sx={{ color: '#9099BF', fontSize: '18px' }} />
              </IconButton>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
