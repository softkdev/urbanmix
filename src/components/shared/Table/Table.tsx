import {
  Table as MuiTable,
  TableProps as MuiTableProps,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
  TableCellProps as MuiTableCellProps,
  TableContainer,
} from '@mui/material';

export type ITableCell = MuiTableCellProps & {
  label: string;
};

export type ITableRow = Record<string, ITableCell>;

export type TableProps = MuiTableProps & {
  rows: ITableRow[];
  columns: ITableCell[];
  idColumnIndex: number;
};

export function Table({ rows, columns, idColumnIndex }: TableProps) {
  return (
    <TableContainer className="rounded-xl border border-white/20">
      <MuiTable>
        <TableHead>
          <TableRow>
            {columns.map((column) => (
              <TableCell key={column.label} {...column}>
                {column.label}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row[columns[idColumnIndex].label].label}>
              {columns.map((column) => (
                <TableCell key={column.label} {...row[column.label]}>
                  {row[column.label].label}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </MuiTable>
    </TableContainer>
  );
}
