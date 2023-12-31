import { useMemo } from 'react';
import { Stack } from '@mui/material';

import { Column } from '../config';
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
  row: Record<string, string | string[] | boolean | number | Date>;
};

const LeaseLifecycleTableStandardRow = ({
  colors,
  columns,
  emphasizeAction,
  actionColumnIds,
  row,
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
            console.log('names', column.id, row);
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

  return (
    <Stack
      direction="row"
      alignItems="center"
      className="h-[24px] rounded-full"
      sx={{ background: emphasizeAction ? colors.background : colors.action }}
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
