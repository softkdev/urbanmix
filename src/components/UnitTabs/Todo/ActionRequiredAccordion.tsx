import { useMemo } from 'react';
import { Stack } from '@mui/material';
import dayjs from 'dayjs';
import { twMerge } from 'tailwind-merge';

import { ActionItem } from '@/shared/interfaces/Project';
import { convertPseudoDateToRealDate } from '@/helpers/common';

import { StylessTable } from '@/components/shared/Table/StylessTable';
import { ITableCell, ITableRow } from '@/components/shared/Table/Table';

import {
  TodoAccordion,
  bgColorClassByCategory,
  borderColorClassByCategory,
} from './TodoAccordion';
import { PriorityCell } from './PriorityCell';

const oneDayGap = 1 * 24 * 60 * 60 * 1000;

export type ActionRequiredAccordionProps = {
  isUnit?: boolean;
  actions: ActionItem[];
  onClickActionItem(id: string): void;
};

export function ActionRequiredAccordion({
  isUnit,
  actions,
  onClickActionItem,
}: ActionRequiredAccordionProps) {
  const columns: ITableCell[] = useMemo(
    () => [
      {
        label: 'Unit',
        sortable: true,
        className: twMerge(
          'bg-gray-950 !pl-20 text-xs text-stone-200',
          !isUnit && 'hidden'
        ),
      },
      {
        label: 'Action',
        sortable: true,
        className: 'bg-gray-950 !pl-20 text-xs text-stone-200',
      },
      {
        label: 'Priority',
        sortable: true,
        className: 'bg-gray-950 text-xs text-stone-200',
      },
      {
        label: 'Date',
        sortable: false,
        className: 'bg-gray-950 !pr-20 text-xs text-stone-200',
      },
    ],
    [isUnit]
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
        Unit: {
          label: actionItem.unitId,
          value: actionItem.unitId,
          children: (
            <Stack direction="row" gap="9px" alignItems="center">
              <div
                className={twMerge(
                  '!my-1 h-30 w-10 rounded-r-lg',
                  bgColorClassByCategory[actionItem.category]
                )}
              />
              <p className="text-[10px] text-stone-200">{actionItem.unitId}</p>
            </Stack>
          ),
          className: twMerge(
            '!p-0 !border-solid !border !border-r-0',
            borderColorClassByCategory[actionItem.category],
            !isUnit && 'hidden'
          ),
        },
        Action: {
          label: actionItem.title,
          value: actionItem.title,
          children: (
            <Stack direction="row" gap="9px" alignItems="center">
              <div
                className={twMerge(
                  '!my-1 h-30 w-10 rounded-r-lg',
                  bgColorClassByCategory[actionItem.category],
                  isUnit && 'hidden'
                )}
              />
              <p className="text-[10px] text-stone-200">{actionItem.title}</p>
            </Stack>
          ),
          className: twMerge(
            '!p-0 !border-solid !border !border-r-0',
            borderColorClassByCategory[actionItem.category],
            isUnit && '!border-l-0'
          ),
        },
        Priority: {
          label: `${priority}`,
          value: priority * 1e12 + (dueDate?.getTime() || 0),
          children: <PriorityCell priority={priority} />,
          className: twMerge(
            '!p-0 !border-solid !border !border-r-0 !border-l-0',
            borderColorClassByCategory[actionItem.category]
          ),
        },
        Date: {
          label: dueDate ? dayjs(dueDate).format('DD/MM/YYYY') : '-',
          className: twMerge(
            '!text-[10px] text-stone-200 !p-0 !border-solid !border !border-l-0 ',
            borderColorClassByCategory[actionItem.category]
          ),
        },
      } as Record<string, ITableCell>;

      return {
        id: actionItem.id,
        data,
      } as ITableRow;
    });
  }, [actions, isUnit]);

  return (
    <TodoAccordion
      defaultExpanded
      summary={
        <Stack direction="row" gap="5px" alignItems="center">
          <p className="text-sm font-medium">Action Required</p>
          <span className="flex min-w-[16px] rounded-sm bg-zinc-400 px-5 py-2 text-[10px] font-semibold leading-[14px] tracking-tight text-neutral-800">
            {actions.length}
          </span>
        </Stack>
      }
      details={
        <StylessTable
          rows={rows}
          columns={columns}
          height={`${Math.min(
            Math.max(2 * 40, (rows.length + 1) * 40),
            360
          )}px`}
          onClickRow={onClickActionItem}
        />
      }
    />
  );
}
