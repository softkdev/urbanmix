import { Stack } from '@mui/material';

import LeaseLifecycleTableHeader from './LeaseLifecycleTableHeader';
import LeaseLifecycleTableBody from './LeaseLifecycleTableBody';

import { Column } from '../config';
import { TableColors } from './types';

type LeaseLifecycleTableProps = {
  colors: TableColors;
  emphasizeAction?: boolean;
  columns: Column[];
  actionColumnIds: string[];
  rows: Record<string, string | string[] | boolean | number | Date>[];
  onClickRow(unitId: string): void;
};

const LeaseLifecycleTable = ({
  colors,
  emphasizeAction,
  columns,
  actionColumnIds,
  rows,
  onClickRow,
}: LeaseLifecycleTableProps) => {
  return (
    <Stack gap="5px" className="relative">
      <LeaseLifecycleTableHeader colors={colors} columns={columns} />
      <LeaseLifecycleTableBody
        emphasizeAction={emphasizeAction}
        colors={colors}
        columns={columns}
        actionColumnIds={actionColumnIds}
        rows={rows}
        onClickRow={onClickRow}
      />
    </Stack>
  );
};

export default LeaseLifecycleTable;
