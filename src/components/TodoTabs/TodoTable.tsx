import { useEffect, useMemo, useRef, useState } from 'react';
import { Card } from '@mui/material';

import { ActionItem } from '@/shared/interfaces/Project';

import { Table, ITableCell, ITableRow } from '@/components/shared/Table';
import { ProcessBar } from './ProcessBar';

type TodoTableProps = {
  actions: ActionItem[];
  onSelectUnit?(unitId: string): void;
  style?: React.CSSProperties;
};

export function TodoTable({ actions, onSelectUnit, style }: TodoTableProps) {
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

  const columns: ITableCell[] = [
    {
      label: 'Process',
    },
    {
      label: 'Action',
      sortable: true,
    },
    {
      label: 'Priority',
    },
    {
      label: 'Unit',
      sortable: true,
    },
  ];

  const rows: ITableRow[] = useMemo(() => {
    return actions.map((item) => {
      const data = {
        Process: {
          label: item.category,
          children: <ProcessBar category={item.category} />,
        },
        Action: {
          label: item.title,
        },
        Priority: {
          label: item.severtity,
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
  }, [actions]);

  const onActionItemHovered = (id: string) => {
    if (!onSelectUnit) {
      return;
    }
    const row = rows.find((x) => x.id === id);
    const unitId = row?.data.Unit?.label;
    if (unitId) {
      console.log('id', unitId);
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
