import {
  TableContainer,
  Table,
  Paper,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
} from '@mui/material';

import { Unit } from '@/shared/interfaces/Project';

export type UnitTableProps = {
  units: Unit[];
  onClickCeil(element: HTMLElement, unit: Unit, column: 'unit' | 'mesh'): void;
};

export function UnitTable({ units, onClickCeil }: UnitTableProps) {
  return (
    <TableContainer
      component={Paper}
      sx={{ maxHeight: 440, background: 'transparent' }}
    >
      <Table stickyHeader sx={{ minWidth: 500 }}>
        <TableHead>
          <TableRow>
            <TableCell>Unit ID</TableCell>
            <TableCell>Mesh ID</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {units.map((unit) => (
            <TableRow
              key={unit.id}
              sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
            >
              <TableCell
                onClick={(e) => onClickCeil(e.currentTarget, unit, 'unit')}
              >
                {unit.id}
              </TableCell>
              <TableCell
                onClick={(e) => onClickCeil(e.currentTarget, unit, 'mesh')}
              >
                {unit.meshId || 'Not selected'}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
