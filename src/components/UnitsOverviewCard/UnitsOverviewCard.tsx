import { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Stack, Card } from '@mui/material';
import dayjs from 'dayjs';

import { LeaseLifecycle } from '@/shared/enums';
import { Unit } from '@/shared/interfaces/Project';
import { convertPseudoDateToRealDate } from '@/helpers/common';

import { Table, ITableCell, ITableRow } from '@/components/shared/Table';

import { StatusBar } from './StatusBar';
import { StatusInfo } from './StatusInfo';

export const LeaseLifecyelLabel: Record<LeaseLifecycle, string> = {
  NOTICE: 'Renewal',
  INSPECT: 'Inspection',
  TURNOVER: 'Make Ready',
  LEASE: 'Lease',
  DONE: 'Occupied',
};

type UnitsOverviewCardsProps = {
  collapsed: boolean;
  statistic: {
    status: LeaseLifecycle;
    units: number;
    percentage: number;
  };
  units: Unit[];
};

export function UnitsOverviewCard({
  collapsed,
  statistic,
  units,
}: UnitsOverviewCardsProps) {
  const navigate = useNavigate();
  const { projectId, buildingId } = useParams<{
    projectId: string;
    buildingId: string;
  }>();

  const handleClickRow = (id: string) => {
    navigate(id);
  };

  const columns: ITableCell[] = collapsed
    ? [{ label: 'Unit' }, { label: 'Status' }]
    : [
        { label: 'Unit' },
        { label: 'BR' },
        { label: 'Bath' },
        { label: 'sqft' },
        { label: 'Lease End' },
        { label: 'Rent' },
        { label: 'Status' },
      ];

  const rows: ITableRow[] = useMemo(() => {
    return units.map((unit) => {
      const collapsedData = {
        Unit: {
          label: unit?.name || unit.id,
        },
        Status: {
          label: '40%',
          children: <StatusBar percentage={40} status={statistic.status} />,
        },
      } as Record<string, ITableCell>;

      const date = convertPseudoDateToRealDate(unit.leaseEndDate);

      const data = {
        Unit: {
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
          label: '40%',
          children: <StatusBar percentage={40} status={statistic.status} />,
        },
      } as Record<string, ITableCell>;

      return {
        id: `/projects/${projectId}/${buildingId}/units/${unit.id}`,
        data: collapsed ? collapsedData : data,
      } as ITableRow;
    });
  }, [units, statistic.status, projectId, buildingId, collapsed]);

  return (
    <Card
      variant="elevation"
      elevation={0}
      className="min-w-[318px] bg-white bg-opacity-5 p-16"
      style={{ width: collapsed ? '240px' : '714px' }}
    >
      <Stack gap="16px">
        <StatusInfo
          units={statistic.units}
          percentage={statistic.percentage}
          status={statistic.status}
          title={LeaseLifecyelLabel[statistic.status]}
          collapsed={collapsed}
        />
        <Table
          rows={rows}
          columns={columns}
          stickyHeader
          height="215px"
          px={8}
          onClickRow={handleClickRow}
        />
      </Stack>
    </Card>
  );
}
