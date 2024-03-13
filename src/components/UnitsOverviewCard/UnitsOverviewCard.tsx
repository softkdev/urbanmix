import { useEffect, useState, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Stack, Card } from '@mui/material';
import dayjs from 'dayjs';

import { LeaseLifecycle } from '@/shared/enums';
import { Unit } from '@/shared/interfaces/Project';
import { convertPseudoDateToRealDate } from '@/helpers/common';

import { Table, ITableCell, ITableRow } from '@/components/shared/Table';

import { StatusBar } from './StatusBar';
import { StatusInfo } from './StatusInfo';
import { SortColumn } from '../PortfolioHighlights/PortfolioOverview/SortColumn';

export const LeaseLifecyelLabel: Record<LeaseLifecycle, string> = {
  NOTICE: 'Renewal',
  INSPECT: 'Inspection',
  TURNOVER: 'Make Ready',
  LEASE: 'Lease',
  DONE: 'Occupied',
};

type UnitsOverviewCardsProps = {
  statistic: {
    status: LeaseLifecycle;
    units: number;
    percentage: number;
  };
  units: Unit[];
};

export function UnitsOverviewCard({
  statistic,
  units,
}: UnitsOverviewCardsProps) {
  const navigate = useNavigate();
  const [tblData, setTblData] = useState<Unit[]>(units);
  const [sortKey, setSortKey] = useState<string>('id');
  const [ascOrder, setAscOrder] = useState<boolean>(true);

  const { projectId, buildingId } = useParams<{
    projectId: string;
    buildingId: string;
  }>();

  useEffect(() => {
    setTblData((prevTblData) =>
      [...prevTblData].sort((a, b) => {
        if (
          typeof a[sortKey as keyof typeof a] === 'number' &&
          typeof b[sortKey as keyof typeof b] === 'number'
        ) {
          return ascOrder
            ? (a[sortKey as keyof typeof a] as number) -
                (b[sortKey as keyof typeof b] as number)
            : (b[sortKey as keyof typeof b] as number) -
                (a[sortKey as keyof typeof a] as number);
        }

        return ascOrder
          ? (a[sortKey as keyof typeof a] as string).localeCompare(
              b[sortKey as keyof typeof b] as string
            )
          : (b[sortKey as keyof typeof b] as string).localeCompare(
              a[sortKey as keyof typeof a] as string
            );
      })
    );
  }, [sortKey, ascOrder]);

  const handleClickRow = (id: string) => {
    navigate(id);
  };

  const columns: ITableCell[] = [
    {
      label: 'Units',
      children: (
        <SortColumn
          label="Units"
          curKey={tblData[0].name ? 'name' : 'id'}
          sortKey={sortKey}
          setSortKey={setSortKey}
          ascOrder={ascOrder}
          setAscOrder={setAscOrder}
        />
      ),
    },
    {
      label: 'BR',
      children: (
        <SortColumn
          label="BR"
          curKey="numBedrooms"
          sortKey={sortKey}
          setSortKey={setSortKey}
          ascOrder={ascOrder}
          setAscOrder={setAscOrder}
        />
      ),
    },
    {
      label: 'Bath',
      children: (
        <SortColumn
          label="Bath"
          curKey="numBedrooms"
          sortKey={sortKey}
          setSortKey={setSortKey}
          ascOrder={ascOrder}
          setAscOrder={setAscOrder}
        />
      ),
    },
    {
      label: 'sqft',
      children: (
        <SortColumn
          label="sqft"
          curKey="sqft"
          sortKey={sortKey}
          setSortKey={setSortKey}
          ascOrder={ascOrder}
          setAscOrder={setAscOrder}
        />
      ),
    },
    {
      label: 'Lease End',
      children: (
        <SortColumn
          label="Lease End"
          curKey="numBedrooms"
          sortKey={sortKey}
          setSortKey={setSortKey}
          ascOrder={ascOrder}
          setAscOrder={setAscOrder}
        />
      ),
    },
    {
      label: 'Rent',
      children: (
        <SortColumn
          label="Rent"
          curKey={tblData[0].affordable ? 'actualRent' : 'marketRent'}
          sortKey={sortKey}
          setSortKey={setSortKey}
          ascOrder={ascOrder}
          setAscOrder={setAscOrder}
        />
      ),
    },
    { label: 'Status' },
  ];

  const rows: ITableRow[] = useMemo(() => {
    return tblData.map((unit) => {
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
          label: '40%',
          children: <StatusBar status={statistic.status} />,
        },
      } as Record<string, ITableCell>;

      return {
        id: `/projects/${projectId}/${buildingId}/units/${unit.id}`,
        data,
      } as ITableRow;
    });
  }, [tblData, statistic.status, projectId, buildingId]);

  return (
    <Card
      variant="elevation"
      elevation={0}
      className="min-w-[318px] bg-white bg-opacity-5 p-16"
      style={{ width: '714px' }}
    >
      <Stack gap="16px">
        <StatusInfo
          units={statistic.units}
          percentage={statistic.percentage}
          status={statistic.status}
          title={LeaseLifecyelLabel[statistic.status]}
        />
        <Table
          rows={rows}
          columns={columns}
          stickyHeader
          height="230px"
          px={8}
          onClickRow={handleClickRow}
        />
      </Stack>
    </Card>
  );
}
