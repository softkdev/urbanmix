import { useMemo } from 'react';
import {
  Stack,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Divider,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import dayjs from 'dayjs';
import { twMerge } from 'tailwind-merge';

import { ActionItem, ActionItemCategory } from '@/shared/interfaces/Project';
import { convertPseudoDateToRealDate } from '@/helpers/common';

import { ITableCell, ITableRow } from '@/components/shared/Table/Table';
import { VirtualizedTable } from '@/components/shared/Table';

import { borderColorClassByCategory, labelByCategory } from './TodoAccordion';

import { ActionCategoryCircle } from './ActionCategoryCircle';

const oneDayGap = 1 * 24 * 60 * 60 * 1000;

export type ActionGroupProps = {
  category: ActionItemCategory;
  actionItems: ActionItem[];
  expanded?: boolean;
  onChangeExpanded: (category: ActionItemCategory, expanded: boolean) => void;
  onClickActionItem(id: string): void;
};

export function ActionGroup({
  category,
  actionItems,
  expanded,
  onChangeExpanded,
  onClickActionItem,
}: ActionGroupProps) {
  const columns: ITableCell[] = useMemo(
    () => [
      {
        label: 'Task',
        sortable: true,
        className: 'bg-gray-950 border-zinc-600 pl-[24px]',
      },
      {
        label: 'Priority',
        sortable: true,
        className: 'bg-gray-950 border-zinc-600',
      },
      {
        label: 'Due on',
        sortable: false,
        className: 'bg-gray-950 border-zinc-600',
      },
    ],
    []
  );

  const rows: ITableRow[] = useMemo(() => {
    return actionItems.map((actionItem) => {
      const dueDate = convertPseudoDateToRealDate(actionItem.dueDate);

      let priority: number = 2;

      if (dueDate) {
        const adayAgo = new Date(dueDate.getTime() - oneDayGap);
        const adayLater = new Date(dueDate.getTime() + oneDayGap);
        const now = new Date();

        priority = now > adayLater ? 0 : priority;
        priority = now <= adayAgo ? 1 : priority;
      }

      const data = {
        Task: {
          label: actionItem.title,
          value: actionItem.title,
          className: twMerge(
            'text-sm text-zinc-400 border-zinc-600 border-l-[13px]',
            borderColorClassByCategory[category]
          ),
        },
        Priority: {
          label:
            priority === 0
              ? 'Overdue'
              : priority === 1
                ? 'Due Now'
                : 'Due Soon',
          value: priority * 1e12 + (dueDate?.getTime() || 0),
          className: twMerge('text-sm text-zinc-400 border-zinc-600'),
        },
        'Due on': {
          label: dueDate ? dayjs(dueDate).format('DD/MM/YYYY') : '-',
          className: twMerge('text-sm text-zinc-400 border-zinc-600 border-r'),
        },
      } as Record<string, ITableCell>;

      return {
        id: actionItem.id,
        data,
      } as ITableRow;
    });
  }, [actionItems, category]);

  return (
    <Accordion
      className="!m-0 bg-transparent"
      expanded={expanded}
      onChange={() => onChangeExpanded(category, !expanded)}
    >
      <AccordionSummary
        className={twMerge(
          '!m-0 !min-h-0 rounded-xl border-[3px] border-solid !px-32 !py-10 text-white',
          borderColorClassByCategory[category]
        )}
        expandIcon={<ExpandMoreIcon className=" hidden" />}
        sx={{ '& .MuiAccordionSummary-content': { margin: '0 !important' } }}
      >
        <Stack direction="row" gap="22px" alignItems="center">
          <ActionCategoryCircle category={category} />

          <Stack direction="row" gap="8px" alignItems="center">
            <span className="text-sm capitalize tracking-tight">
              {labelByCategory[category]} Tasks
            </span>
            <Divider orientation="vertical" className="h-16 border-white" />
            <span className="text-sm tracking-tight">Overdue</span>
          </Stack>
        </Stack>
      </AccordionSummary>

      <AccordionDetails
        className="bg-zinc-900 p-0"
        sx={{
          height: `${Math.max(80, (rows.length + 1) * 40) + rows.length + 1}px`,
        }}
      >
        <VirtualizedTable
          rows={rows}
          columns={columns}
          height={`${Math.max(80, (rows.length + 1) * 40)}px`}
          px={8}
          onClickRow={onClickActionItem}
          classNames={{
            container:
              'rounded-none border-0 border-b border-b-solid border-zinc-600',
          }}
        />
      </AccordionDetails>
    </Accordion>
  );
}
