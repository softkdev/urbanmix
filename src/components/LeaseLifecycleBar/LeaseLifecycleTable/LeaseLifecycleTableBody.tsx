import { Stack } from '@mui/material';

import LeaseLifecycleTableRow from './LeaseLifecycleTableRow';

import { Column, unitIdColumn } from '../config';
import { TableColors } from './types';

type LeaseLifecycleTableBodyProps = {
  colors: TableColors;
  columns: Column[];
  emphasizeAction?: boolean;
  actionColumnIds: string[];
  rows: Record<string, string | string[] | boolean | number | Date>[];
  onClickRow(unitId: string): void;
};

const LeaseLifecycleTableBody = ({
  colors,
  columns,
  actionColumnIds,
  emphasizeAction,
  rows,
  onClickRow,
}: LeaseLifecycleTableBodyProps) => {
  return (
    <Stack gap="5px" className="pt-[3px]">
      {rows.map((row) => (
        <LeaseLifecycleTableRow
          key={row[unitIdColumn.id] as string}
          colors={colors}
          emphasizeAction={emphasizeAction}
          row={row}
          columns={columns}
          actionColumnIds={actionColumnIds}
          onClickRow={onClickRow}
        />
      ))}
    </Stack>
  );
};

export default LeaseLifecycleTableBody;
