import { useEffect, useMemo, useState } from 'react';
import { Stack } from '@mui/material';

import { Table, ITableCell, ITableRow } from '@/components/shared/Table';

import OverviewStatus from './OverviewStatus';
import { SortColumn, TableData } from './SortColumn';
import { PortfolioHighlightCard } from '../PortfolioHighlightCard';

export type PortfolioOverviewCardProps = {
  type?: string;
};

const initialData = [
  {
    id: '123',
    type: 'Studio',
    units: 56,
    market: 1000,
    affordable: 400,
  },
  {
    id: '125',
    type: '2 BR',
    units: 57,
    market: 1200,
    affordable: 600,
  },
  {
    id: '126',
    type: 'Bedroom',
    units: 68,
    market: 900,
    affordable: 620,
  },
  {
    id: '128',
    type: 'Studio',
    units: 14,
    market: 900,
    affordable: 620,
  },
  {
    id: '129',
    type: 'The Dime',
    units: 25,
    market: 900,
    affordable: 620,
  },
  {
    id: '121',
    type: 'Sky building',
    units: 53,
    market: 900,
    affordable: 620,
  },
  {
    id: '122',
    type: 'Miami',
    units: 54,
    market: 900,
    affordable: 620,
  },
];

export default function PortfolioOverviewCard({
  type,
}: PortfolioOverviewCardProps) {
  const [tblData, setTblData] = useState<TableData[]>(initialData);
  const [sortKey, setSortKey] = useState<keyof TableData>('id');
  const [ascOrder, setAscOrder] = useState<boolean>(true);

  useEffect(() => {
    setTblData((prevTblData) =>
      [...prevTblData].sort((a, b) => {
        if (typeof a[sortKey] === 'number' && typeof b[sortKey] === 'number') {
          return ascOrder
            ? (a[sortKey] as number) - (b[sortKey] as number)
            : (b[sortKey] as number) - (a[sortKey] as number);
        }

        return ascOrder
          ? (a[sortKey] as string).localeCompare(b[sortKey] as string)
          : (b[sortKey] as string).localeCompare(a[sortKey] as string);
      })
    );
  }, [sortKey, ascOrder]);

  const columns = [
    {
      label: 'Type',
      children: (
        <SortColumn
          label="Type"
          curKey="type"
          sortKey={sortKey}
          setSortKey={setSortKey}
          ascOrder={ascOrder}
          setAscOrder={setAscOrder}
        />
      ),
    },
    {
      label: 'Units',
      children: (
        <SortColumn
          label="Units"
          curKey="units"
          sortKey={sortKey}
          setSortKey={setSortKey}
          ascOrder={ascOrder}
          setAscOrder={setAscOrder}
        />
      ),
    },
    { label: 'Market' },
    { label: 'Affordable' },
  ];

  const rows: ITableRow[] = useMemo(() => {
    return tblData.map((item) => {
      const data = {
        Type: {
          label: item?.type || item.id,
        },
        Units: {
          label: `${item.units as string}`,
        },
        Market: {
          label: `${item.market as string}`,
        },
        Affordable: {
          label: `${item.affordable as string}`,
        },
      } as Record<string, ITableCell>;

      return {
        id: `${item.id as string}`,
        data,
      } as ITableRow;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sortKey, ascOrder]);

  return (
    <PortfolioHighlightCard
      title="Overview"
      rightWidget="35 Projects | 675 units"
      type={type || ''}
    >
      <Stack direction="row" gap="16px" className="w-full">
        <Stack direction="row" gap="16px" className="w-full">
          <Table
            rows={rows}
            columns={columns}
            stickyHeader
            height="143px"
            headerHeight="30px"
            rowHeight="28.5px"
            px={8}
          />
        </Stack>
        <Stack
          direction="column"
          className="!w-[160px]"
          gap="12px"
          justifyContent="space-between"
        >
          <OverviewStatus value={800} units="Market Units" />
          <OverviewStatus value={200} units="Affordable Units" />
        </Stack>
      </Stack>
    </PortfolioHighlightCard>
  );
}
