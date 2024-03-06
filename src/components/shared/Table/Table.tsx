import { useState, useRef, useEffect, useId } from 'react';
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

import colors from '@/mui/colors';

export type ITableCell = MuiTableCellProps & {
  label: string;
};

export type ITableRow = {
  id: string;
  data: Record<string, ITableCell>;
};

export type TableProps = MuiTableProps & {
  rows: ITableRow[];
  columns: ITableCell[];
  onClickRow?: (rowId: string) => void;
};

export function Table({ rows, columns, onClickRow }: TableProps) {
  const id = useId();

  const ref = useRef<HTMLTableElement>(null);

  const [widths, setWidths] = useState<number[] | null>(null);

  useEffect(() => {
    if (!ref.current || columns.length < 2) {
      return;
    }

    const table = ref.current;

    const tempWidths: number[] = [];

    for (let i = 0; i < columns.length; i += 1) {
      const elements = table.getElementsByClassName(`${id}-${i}`);

      let maxWidth = 0;

      for (let j = 0; j < elements.length; j += 1) {
        maxWidth = Math.max(maxWidth, elements[j].clientWidth);
      }

      tempWidths.push(maxWidth + 1);
    }

    setWidths(tempWidths);
  }, [columns, id]);

  return (
    <TableContainer className="rounded-xl border border-white/20">
      <MuiTable ref={ref} className="!border-spacing-10">
        <TableHead>
          <TableRow className="flex justify-between" sx={{ gap: `8px` }}>
            {columns.map((column, index) => (
              <TableCell
                key={column.label}
                {...column}
                className={`${id}-${index} ${column.className || ''}`}
                sx={{
                  width: widths && widths[index] ? widths[index] : 'inherit',
                }}
              >
                {column.children ? column.children : column.label}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row) => (
            <TableRow
              key={row.id}
              className="flex justify-between"
              onClick={() => onClickRow && onClickRow(row.id)}
              sx={{
                gap: `8px`,
                cursor: onClickRow ? 'pointer' : '',
                '&:hover': { color: onClickRow ? colors.hovered : '' },
              }}
            >
              {columns.map((column, index) => (
                <TableCell
                  key={column.label}
                  {...row.data[column.label]}
                  className={`${id}-${index} ${column.className || ''}`}
                  sx={{
                    width: widths && widths[index] ? widths[index] : 'inherit',
                  }}
                >
                  {row.data[column.label].children
                    ? row.data[column.label].children
                    : row.data[column.label].label}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </MuiTable>
    </TableContainer>
  );
}
