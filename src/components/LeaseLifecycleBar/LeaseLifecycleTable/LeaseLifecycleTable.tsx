import { Stack } from '@mui/material';

import LeaseLifecycleTableHeader from './LeaseLifecycleTableHeader';
import LeaseLifecycleTableBody from './LeaseLifecycleTableBody';

import { Column, RowDataType } from '../config';
import { TableColors } from './types';

type LeaseLifecycleTableProps = {
  colors: TableColors;
  emphasizeAction?: boolean;
  columns: Column[];
  actionColumnIds: string[];
  rows: RowDataType[];
  onClickRow?(rowId: string): void;
  tableMode: 'standard' | 'headless';
};

const LeaseLifecycleTable = ({
  colors,
  emphasizeAction,
  columns,
  actionColumnIds,
  rows,
  tableMode,
  onClickRow,
}: LeaseLifecycleTableProps) => {
  return (
    <Stack gap="5px" className="relative">
      {tableMode === 'standard' ? (
        <LeaseLifecycleTableHeader colors={colors} columns={columns} />
      ) : null}
      <LeaseLifecycleTableBody
        emphasizeAction={emphasizeAction}
        colors={colors}
        columns={columns}
        actionColumnIds={actionColumnIds}
        rows={rows}
        tableMode={tableMode}
        onClickRow={onClickRow}
      />
    </Stack>
  );
};

export default LeaseLifecycleTable;
