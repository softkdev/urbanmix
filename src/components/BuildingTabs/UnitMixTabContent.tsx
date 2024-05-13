import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Card } from '@mui/material';
import dayjs from 'dayjs';

import { Unit } from '@/shared/interfaces/Project';
import {
  convertPseudoDateToRealDate,
  getLongNumberStr,
} from '@/helpers/common';

import {
  ITableCell,
  ITableRow,
  VirtualizedTable,
} from '@/components/shared/Table';

import { StatusBar } from '../UnitsOverviewCard/StatusBar';

type UnitMixTabContentProps = {
  units: Unit[];
  hoveredUnitId: string | null;
  onSelectUnit(unitId: string | null): void;
};

export function UnitMixTabContent({
  units,
  hoveredUnitId,
  onSelectUnit,
}: UnitMixTabContentProps) {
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

  const handleClickRow = useCallback(
    (id: string) => {
      navigate(`/projects/${projectId}/${buildingId}/units/${id}`);
    },
    [buildingId, navigate, projectId]
  );

  const columns: ITableCell[] = useMemo(
    () => [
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
    ],
    []
  );

  const rows: ITableRow[] = useMemo(() => {
    return units.map((unit) => {
      const date = convertPseudoDateToRealDate(unit.leaseEndDate);

      const data = {
        Units: {
          label: unit?.name || unit.id,
        },
        BR: {
          label: `${
            Number.isNaN(unit.numBedrooms) ? 'Studio' : unit.numBedrooms
          }`,
          value: unit.numBedrooms,
        },
        Bath: {
          label: `${Number.isNaN(unit.numBathrooms) ? '' : unit.numBathrooms}`,
          value: unit.numBathrooms,
        },
        sqft: {
          label: `${Number.isNaN(unit.sqft) ? '' : unit.sqft}`,
          value: unit.sqft,
        },
        'Lease End': {
          label: date ? dayjs(date).format('DD MMM YYYY') : '',
          value: date?.getTime(),
        },
        Rent: {
          label: `$${getLongNumberStr(
            (unit.affordable ? unit.actualRent : unit.marketRent) || 0
          )}`,
          value: unit.affordable ? unit.actualRent : unit.marketRent,
        },
        Status: {
          label: unit.currentState,
          children: <StatusBar status={unit.currentState} />,
        },
      } as Record<string, ITableCell>;

      return {
        id: unit.id,
        data,
      } as ITableRow;
    });
  }, [units]);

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
        hoveredRowId={hoveredUnitId || undefined}
        onChangeHover={onSelectUnit}
      />
    </Card>
  );
}
