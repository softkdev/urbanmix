import { useEffect, useMemo, useRef, useState } from 'react';
import dayjs from 'dayjs';
import { Card, LinearProgress } from '@mui/material';

import { ActionItem } from '@/shared/interfaces/Project';

import { Table, ITableCell, ITableRow } from '@/components/shared/Table';
import { convertPseudoDateToRealDate } from '@/helpers/common';
import { useProjects } from '@/shared/hooks/useProjects';
import { ProcessBar } from './ProcessBar';

type TodoTableProps = {
  actions: ActionItem[];
  onSelectUnit?(unitId: string): void;
  style?: React.CSSProperties;
};

export function TodoTable({ actions, onSelectUnit, style }: TodoTableProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [height, setHight] = useState(250);
  const projects = useProjects();

  useEffect(() => {
    if (ref.current) {
      const elem = ref.current;

      new ResizeObserver(() => {
        setHight(elem.clientHeight);
      }).observe(elem);
    }
  }, []);

  const columns: ITableCell[] = [
    {
      label: 'Process',
    },
    {
      label: 'Action',
      sortable: true,
    },
    {
      label: 'Date',
      sortable: true,
    },
    {
      label: 'Project',
      sortable: true,
    },
    {
      label: 'Unit',
      sortable: true,
    },
    {
      label: 'Progress',
    },
  ];

  const rows: ITableRow[] = useMemo(() => {
    return actions.map((item) => {
      const date = item.dueDate
        ? convertPseudoDateToRealDate(item.dueDate)
        : null;
      const projectName =
        projects.find((x) => x.id === item.projectId)?.name || '';
      const data = {
        Process: {
          label: item.category,
          children: <ProcessBar category={item.category} />,
        },
        Action: {
          label: item.title,
        },
        Date: {
          label: date ? dayjs(date).format('MM.DD.YYYY') : '',
        },
        Project: {
          label: projectName,
        },
        Progress: {
          label: 'dawda',
          children: (
            <div className="m-auto w-full p-2">
              <LinearProgress
                variant="determinate"
                value={Math.random() * 100}
              />
            </div>
          ),
        },
        Unit: {
          label: item.unitId,
        },
      } as Record<string, ITableCell>;

      return {
        id: item.id,
        data,
      } as ITableRow;
    });
  }, [actions, projects]);

  const onActionItemHovered = (id: string) => {
    if (!onSelectUnit) {
      return;
    }
    const row = rows.find((x) => x.id === id);
    const unitId = row?.data.Unit?.label;
    if (unitId) {
      onSelectUnit(unitId);
    }
  };

  return (
    <Card
      variant="elevation"
      elevation={0}
      className="h-full min-w-[318px] bg-white bg-opacity-5 p-16"
      style={{ width: '714px', ...style }}
      ref={ref}
    >
      <Table
        rows={rows}
        columns={columns}
        stickyHeader
        height={`${height - 32}px`}
        px={8}
        onClickRow={() => {}}
        onMouseLeaveRow={onActionItemHovered}
        onMouseEnterRow={onActionItemHovered}
      />
    </Card>
  );
}
