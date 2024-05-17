import { useMemo } from 'react';
import { Stack } from '@mui/material';
import dayjs from 'dayjs';

import { ActionItem } from '@/shared/interfaces/Project';
import { convertPseudoDateToRealDate } from '@/helpers/common';

import { StylessTable } from '@/components/shared/Table/StylessTable';
import { ITableCell, ITableRow } from '@/components/shared/Table/Table';

import { TodoAccordion } from './TodoAccordion';

const oneDayGap = 1 * 24 * 60 * 60 * 1000;

export type ActionRequiredAccordionProps = {
  actions: ActionItem[];
  onClickActionItem(id: string): void;
};

export function ActionRequiredAccordion({
  actions,
  onClickActionItem,
}: ActionRequiredAccordionProps) {
  const columns: ITableCell[] = useMemo(
    () => [
      {
        label: 'Action',
        sortable: true,
      },
      {
        label: 'Priority',
        sortable: true,
      },
      {
        label: 'Date',
        sortable: false,
      },
    ],
    []
  );

  const rows: ITableRow[] = useMemo(() => {
    return actions.map((actionItem) => {
      const dueDate = convertPseudoDateToRealDate(actionItem.dueDate);

      let priority: number = 2;

      if (dueDate) {
        const adayAgo = new Date(dueDate.getTime() - oneDayGap);
        const adayLater = new Date(dueDate.getTime() + oneDayGap);
        const now = new Date();

        priority = now > adayLater ? 0 : priority;
        priority = now > adayAgo && now < adayLater ? 2 : priority;
      }

      const data = {
        Action: {
          label: actionItem.title,
          value: actionItem.title,
        },
        Priority: {
          label: `${priority}`,
          value: priority * 1e12 + (dueDate?.getTime() || 0),
        },
        Date: {
          label: dueDate ? dayjs(dueDate).format('DD/MM/YYYY') : '-',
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
        <Stack direction="row" gap="5px" alignItems="center">
          Action Required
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
