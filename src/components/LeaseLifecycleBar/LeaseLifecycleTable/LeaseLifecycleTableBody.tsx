import { Stack } from '@mui/material';

import LeaseLifecycleTableRow from './LeaseLifecycleTableRow';

import { Column, RowDataType } from '../config';
import { TableColors } from './types';

type LeaseLifecycleTableBodyProps = {
  colors: TableColors;
  columns: Column[];
  emphasizeAction?: boolean;
  actionColumnIds: string[];
  rows: RowDataType[];
  tableMode: 'standard' | 'headless';
  onClickRow?(rowId: string): void;
};

const LeaseLifecycleTableBody = ({
  colors,
  columns,
  actionColumnIds,
  emphasizeAction,
  rows,
  tableMode,
  onClickRow,
}: LeaseLifecycleTableBodyProps) => {
  const className =
    tableMode === 'standard'
      ? 'pt-[3px]'
      : 'relative -top-[24px] -left-[20px] z-[1] h-[24px] rounded-full';

  return (
    <Stack gap="5px" className={className}>
      {rows.map((row) => (
        <LeaseLifecycleTableRow
          key={row.key}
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
