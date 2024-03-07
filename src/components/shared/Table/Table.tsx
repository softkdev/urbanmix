import { useRef, useEffect, useId } from 'react';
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
import { twMerge } from 'tailwind-merge';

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
  height?: string;
  px?: number;
};

export function Table({
  rows,
  columns,
  onClickRow,
  height,
  stickyHeader,
  px = 32,
  ...rest
}: TableProps) {
  const id = useId();

  const ref = useRef<HTMLTableElement>(null);

  useEffect(() => {
    if (!ref.current) {
      return () => {};
    }

    const table = ref.current;

    if (columns.length < 2 || rows.length === 0) {
      return () => {
        const spacingElements = table.getElementsByClassName(
          `${id}-spacing-element`
        );

        console.log(spacingElements.length);

        for (let i = 0; i < spacingElements.length; i += 1) {
          spacingElements[i].remove();
        }
      };
    }

    for (let i = 0; i < columns.length; i += 1) {
      const elements = table.getElementsByClassName(`${id}-${i}`);

      let maxWidth = 0;

      for (let j = 0; j < elements.length; j += 1) {
        maxWidth = Math.max(maxWidth, elements[j].clientWidth);
      }

      for (let j = 0; j < elements.length; j += 1) {
        const space = maxWidth - elements[j].clientWidth;
        const newDiv = document.createElement('div');
        newDiv.setAttribute('class', `${id}-spacing-element`);
        newDiv.style.width = `${space}px`;
        newDiv.style.height = `1px`;
        newDiv.style.display = 'inline-block';
        elements[j].appendChild(newDiv);
      }
    }

    return () => {
      const spacingElements = table.getElementsByClassName(
        `${id}-spacing-element`
      );

      for (let i = 0; i < spacingElements.length; i += 1) {
        spacingElements[i].remove();
      }
    };
  }, [columns, rows, id, px]);

  return (
    <TableContainer
      className="rounded-xl border border-white/20"
      sx={{ maxHeight: height }}
    >
      <MuiTable
        ref={ref}
        className={twMerge(stickyHeader && 'relative flex w-full flex-col')}
        {...rest}
      >
        <TableHead
          className={twMerge(stickyHeader && 'sticky top-0 z-10 flex w-full')}
        >
          <TableRow className="flex w-full justify-between" sx={{ gap: `8px` }}>
            {columns.map((column, index) => (
              <TableCell
                key={column.label}
                {...column}
                className={`flex ${id}-${index} ${column.className || ''}`}
                sx={{
                  ':first-of-type': {
                    paddingLeft: `${px}px` || '32px',
                  },
                  ':last-of-type': {
                    paddingRight: `${px}px` || '32px',
                  },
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
              className="flex w-full justify-between"
              onClick={() => onClickRow && onClickRow(row.id)}
              sx={{
                gap: `8px`,
                cursor: onClickRow ? 'pointer' : '',
                '&:hover': {
                  background: onClickRow ? 'rgba(255,255,255,0.12)' : '',
                },
              }}
            >
              {columns.map((column, index) => (
                <TableCell
                  key={column.label}
                  {...row.data[column.label]}
                  className={`flex ${id}-${index} ${column.className || ''}`}
                  sx={{
                    ':first-of-type': {
                      paddingLeft: `${px}px` || '32px',
                    },
                    ':last-of-type': {
                      paddingRight: `${px}px` || '32px',
                    },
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
