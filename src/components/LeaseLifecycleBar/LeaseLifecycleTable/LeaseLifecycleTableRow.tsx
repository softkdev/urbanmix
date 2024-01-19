import { useCallback, useMemo, ReactNode } from 'react';
import { Stack } from '@mui/material';

import { Column, RowDataType, unitIdColumn } from '../config';
import { TableColors } from './types';

import RadioColumn from './RadioColumn';
import PercentageColumn from './PercentageColumn';
import ItemColumn from './ItemColumn';
import NamesColumn from './NamesColumn';

type LeaseLifecycleTableStandardRowProps = {
  colors: TableColors;
  columns: Column[];
  emphasizeAction?: boolean;
  actionColumnIds: string[];
  row: RowDataType;
  onClickRow?(rowId: string): void;
};

const LeaseLifecycleTableStandardRow = ({
  colors,
  columns,
  emphasizeAction,
  actionColumnIds,
  row,
  onClickRow,
}: LeaseLifecycleTableStandardRowProps) => {
  const allColumns = useMemo(
    () =>
      columns.map((column) => {
        switch (column.type) {
          case 'item': {
            return {
              id: column.id,
              component: (
                <ItemColumn text={row[column.id] as string} column={column} />
              ),
            };
          }
          case 'date': {
            return {
              id: column.id,
              component: (
                <ItemColumn
                  text={`${((row[column.id] as Date).getMonth() + 1)
                    .toString()
                    .padStart(2, '0')}/${(row[column.id] as Date)
                    .getDate()
                    .toString()
                    .padStart(2, '0')}/${(
                    row[column.id] as Date
                  ).getFullYear()}`}
                  column={column}
                />
              ),
            };
          }
          case 'money': {
            return {
              id: column.id,
              component: (
                <ItemColumn
                  text={`${row[column.id] as string}`}
                  column={column}
                />
              ),
            };
          }
          case 'names': {
            return {
              id: column.id,
              component: (
                <NamesColumn
                  names={row[column.id] as string[]}
                  colors={colors}
                  column={column}
                />
              ),
            };
          }
          case 'radio': {
            return {
              id: column.id,
              component: (
                <RadioColumn
                  checked={row[column.id] as boolean}
                  colors={colors}
                  column={column}
                />
              ),
            };
          }
          case 'percentage': {
            return {
              id: column.id,
              component: (
                <PercentageColumn
                  percentage={row[column.id] as number}
                  colors={colors}
                  column={column}
                />
              ),
            };
          }
          case 'component': {
            return {
              id: column.id,
              component: row[column.id] as ReactNode,
            };
          }
          default: {
            return {
              id: column.id,
              component: (
                <ItemColumn text={row[column.id] as string} column={column} />
              ),
            };
          }
        }
      }),
    [colors, columns, row]
  );

  const normalColumns = useMemo(
    () => allColumns.filter((column) => !actionColumnIds.includes(column.id)),
    [actionColumnIds, allColumns]
  );

  const actionColumns = useMemo(
    () => allColumns.filter((column) => actionColumnIds.includes(column.id)),
    [actionColumnIds, allColumns]
  );

  const handleClick = useCallback(() => {
    if (onClickRow) {
      onClickRow(row[unitIdColumn.id] as string);
    }
  }, [onClickRow, row]);

  const selectedClasses = row.selected ? `outline outline-1 outline-white` : '';

  return (
    <Stack
      direction="row"
      alignItems="center"
      className={`h-[24px] cursor-pointer rounded-full hover:opacity-80 ${selectedClasses}`}
      sx={{ background: emphasizeAction ? colors.background : colors.action }}
      onClick={handleClick}
    >
      <Stack
        direction="row"
        alignItems="center"
        className="h-full rounded-full"
        sx={{
          background: emphasizeAction ? '' : colors.background,
        }}
      >
        {normalColumns.map((item, index) => (
          <div
            key={item.id}
            style={{
              borderRight:
                index < normalColumns.length - 1
                  ? `solid 3px ${colors.splitor}`
                  : '',
            }}
          >
            {item.component}
          </div>
        ))}
      </Stack>
      <Stack
        direction="row"
        alignItems="center"
        className="h-full rounded-full"
        sx={{
          background: emphasizeAction ? colors.action : '',
        }}
      >
        {actionColumns.map((item, index) => (
          <div
            key={item.id}
            style={{
              borderRight:
                index < actionColumns.length - 1
                  ? `solid 3px ${colors.splitor}`
                  : '',
            }}
          >
            {item.component}
          </div>
        ))}
      </Stack>
    </Stack>
  );
};

export default LeaseLifecycleTableStandardRow;
