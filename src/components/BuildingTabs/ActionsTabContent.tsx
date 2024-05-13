import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { Card } from '@mui/material';
import dayjs from 'dayjs';

import { ActionItem } from '@/shared/interfaces/Project';
import { convertPseudoDateToRealDate } from '@/helpers/common';

import {
  ITableCell,
  ITableRow,
  VirtualizedTable,
} from '@/components/shared/Table';

import { StatusBar } from './StatusBar';

type ActionsTabContentProps = {
  actionItems: ActionItem[];
};

export function ActionsTabContent({ actionItems }: ActionsTabContentProps) {
  const navigate = useNavigate();
  const ref = useRef<HTMLDivElement>(null);
  const [height, setHight] = useState(250);

  useEffect(() => {
    if (ref.current) {
      const elem = ref.current;

      new ResizeObserver(() => {
        setHight(elem.clientHeight);
      }).observe(elem);
    }
  }, []);

  const handleClickRow = useCallback(
    (id: string) => {
      const action = actionItems.find((item) => item.id === id);

      if (action) {
        navigate(
          `/projects/${action.projectId}/${action.buildingId}/units/${action.unitId}`
        );
      }
    },
    [actionItems, navigate]
  );

  const columns: ITableCell[] = useMemo(
    () => [
      {
        label: 'Units',
        sortable: true,
      },
      {
        label: 'Action',
        sortable: true,
      },
      {
        label: 'Due Date',
        sortable: true,
      },
      {
        label: 'Status',
        sortable: true,
      },
    ],
    []
  );

  const rows: ITableRow[] = useMemo(() => {
    return actionItems.map((actionItem) => {
      const date = convertPseudoDateToRealDate(actionItem.dueDate);

      const data = {
        Units: {
          label: actionItem.unitId,
          value: actionItem.unitId,
        },
        Action: {
          label: actionItem.title,
          value: actionItem.title,
        },
        'Due Date': {
          label: dayjs(date).format('DD MMM YYYY'),
          value: date,
        },
        Status: {
          label: actionItem.category,
          value: actionItem.category,
          children: <StatusBar status={actionItem.category} />,
        },
      } as Record<string, ITableCell>;

      return {
        id: actionItem.id,
        data,
      } as ITableRow;
    });
  }, [actionItems]);

  return (
    <Card
      variant="elevation"
      elevation={0}
      className="h-full min-w-[318px] bg-white bg-opacity-5 p-16"
      style={{ width: '714px' }}
      ref={ref}
    >
      <VirtualizedTable
        rows={rows}
        columns={columns}
        height={`${height - 32}px`}
        px={8}
        onClickRow={handleClickRow}
      />
    </Card>
  );
}
