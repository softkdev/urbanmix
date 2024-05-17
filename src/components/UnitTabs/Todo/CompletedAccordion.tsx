import { useMemo } from 'react';
import { Stack } from '@mui/material';
import dayjs from 'dayjs';

import { ActionItem } from '@/shared/interfaces/Project';
import { convertPseudoDateToRealDate } from '@/helpers/common';

import AppIcon from '@/components/shared/AppIcon/AppIcon';

import { StylessTable } from '@/components/shared/Table/StylessTable';
import { ITableCell, ITableRow } from '@/components/shared/Table/Table';

import { TodoAccordion } from './TodoAccordion';

export type CompletedAccordionProps = {
  actions: ActionItem[];
  onClickActionItem(id: string): void;
};

export function CompletedAccordion({
  actions,
  onClickActionItem,
}: CompletedAccordionProps) {
  const columns: ITableCell[] = useMemo(
    () => [
      {
        label: 'Action',
        sortable: true,
      },
      {
        label: 'Date',
        sortable: false,
      },
      {
        label: 'Done',
        sortable: false,
      },
    ],
    []
  );

  const rows: ITableRow[] = useMemo(() => {
    return actions.map((actionItem) => {
      const updateDate = convertPseudoDateToRealDate(actionItem.updateDate);

      const data = {
        Action: {
          label: actionItem.title,
          value: actionItem.title,
        },
        Date: {
          label: dayjs(updateDate).format('DD/MM/YYYY'),
        },
        Done: {
          label: actionItem.status,
        },
      } as Record<string, ITableCell>;

      return {
        id: actionItem.id,
        data,
      } as ITableRow;
    });
  }, [actions]);

  return (
    <TodoAccordion
      summary={
        <Stack
          direction="row"
          gap="5px"
          alignItems="center"
          justifyContent="space-between"
        >
          <Stack direction="row" gap="13px" alignItems="center">
            Completed
            <AppIcon name="success" />
          </Stack>

          <span>{actions.length}</span>
        </Stack>
      }
      details={
        <StylessTable
          rows={rows}
          columns={columns}
          height="347px"
          px={8}
          onClickRow={onClickActionItem}
        />
      }
    />
  );
}
