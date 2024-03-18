import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Card } from '@mui/material';
import dayjs from 'dayjs';

import { LeaseLifecycle } from '@/shared/enums';
import { Unit } from '@/shared/interfaces/Project';
import { convertPseudoDateToRealDate } from '@/helpers/common';

import { Table, ITableCell, ITableRow } from '@/components/shared/Table';

import { StatusBar } from './StatusBar';

export const LeaseLifecyelLabel: Record<LeaseLifecycle, string> = {
  NOTICE: 'Renewal',
  INSPECT: 'Inspection',
  TURNOVER: 'Make Ready',
  LEASE: 'Lease',
  DONE: 'Occupied',
};

type UnitsTablesProps = {
  units: Unit[];
};

export function UnitsTable({ units }: UnitsTablesProps) {
  const navigate = useNavigate();
  const ref = useRef<HTMLDivElement>(null);
  const [height, setHight] = useState(250);

  const { projectId, buildingId } = useParams<{
    projectId: string;
    buildingId: string;
  }>();

  useEffect(() => {
    if (ref.current) {
      const elem = ref.current;

      new ResizeObserver(() => {
        setHight(elem.clientHeight);
      }).observe(elem);
    }
  }, []);

  const handleClickRow = (id: string) => {
    navigate(id);
  };

  const columns: ITableCell[] = [
    {
      label: 'Units',
      sortable: true,
    },
    {
      label: 'BR',
      sortable: true,
    },
    {
      label: 'Bath',
      sortable: true,
    },
    {
      label: 'sqft',
      sortable: true,
    },
    {
      label: 'Lease End',
      sortable: true,
    },
    {
      label: 'Rent',
      sortable: true,
    },
    { label: 'Status' },
  ];

  const rows: ITableRow[] = useMemo(() => {
    return units.map((unit) => {
      const date = convertPseudoDateToRealDate(unit.leaseEndDate);

      const data = {
        Units: {
          label: unit?.name || unit.id,
        },
        BR: {
          label: `${unit.numBedrooms}`,
        },
        Bath: {
          label: `${unit.numBathrooms}`,
        },
        sqft: {
          label: `${unit.sqft}`,
        },
        'Lease End': {
          label: date ? dayjs(date).format('DD MMM YYYY') : '',
        },
        Rent: {
          label: `$${unit.affordable ? unit.actualRent : unit.marketRent}`,
        },
        Status: {
          label: unit.currentState,
          children: <StatusBar status={unit.currentState} />,
        },
      } as Record<string, ITableCell>;

      return {
        id: `/projects/${projectId}/${buildingId}/units/${unit.id}`,
        data,
      } as ITableRow;
    });
  }, [units, projectId, buildingId]);

  return (
    <Card
      variant="elevation"
      elevation={0}
      className="h-full min-w-[318px] bg-white bg-opacity-5 p-16"
      style={{ width: '714px' }}
      ref={ref}
    >
      <Table
        rows={rows}
        columns={columns}
        stickyHeader
        height={`${height - 32}px`}
        px={8}
        onClickRow={handleClickRow}
      />
    </Card>
  );
}
