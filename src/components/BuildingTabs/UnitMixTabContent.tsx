import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Stack } from '@mui/material';
import dayjs from 'dayjs';

import { Unit } from '@/shared/interfaces/Project';
import { LeaseLifecycle } from '@/shared/enums';
import {
  convertPseudoDateToRealDate,
  getLongNumberStr,
} from '@/helpers/common';

import {
  ITableCell,
  ITableRow,
  VirtualizedTable,
} from '@/components/shared/Table';

import { LeaseStatusCircle } from '../LeaseStatusBar/LeaseStatusCircle';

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
      { label: 'Status', sortable: true, className: 'bg-gray-950' },
      {
        label: 'Unit',
        sortable: true,
        className: 'bg-gray-950',
      },
      {
        label: 'Type',
        sortable: true,
        className: 'bg-gray-950',
      },
      {
        label: 'Sq.Ft',
        sortable: true,
        className: 'bg-gray-950',
      },
      {
        label: 'Lease',
        sortable: true,
        className: 'bg-gray-950',
      },
      {
        label: 'Rent',
        sortable: true,
        className: 'bg-gray-950',
      },
    ],
    []
  );

  const rows: ITableRow[] = useMemo(() => {
    return units.map((unit) => {
      const date = convertPseudoDateToRealDate(unit.leaseEndDate);

      const data = {
        Status: {
          label: unit.currentState,
          value: unit.currentState,
          children:
            Array.isArray(unit.currentState) && unit.currentState.length > 0 ? (
              <Stack direction="row" gap="4px" alignItems="center">
                {unit.currentState.map((currentStatus) => (
                  <LeaseStatusCircle
                    key={currentStatus}
                    status={currentStatus}
                  />
                ))}
              </Stack>
            ) : (
              <LeaseStatusCircle
                status={
                  (unit.currentState as LeaseLifecycle) || LeaseLifecycle.NOTICE
                }
              />
            ),
          className: 'border-l border-zinc-600',
        },
        Unit: {
          label: unit?.name || unit.id,
          value: unit?.name || unit.id,
        },
        Type: {
          value:
            (Number.isNaN(unit.numBedrooms) ? 0 : +unit.numBedrooms) * 1000000 +
            (Number.isNaN(unit.numBathrooms) ? 0 : +unit.numBathrooms),
          label:
            Number.isNaN(unit.numBedrooms) || +unit.numBedrooms === 0
              ? 'Studio'
              : `${unit.numBedrooms}B${
                  Number.isNaN(unit.numBathrooms)
                    ? ''
                    : `/${unit.numBathrooms}B`
                }`,
        },
        'Sq.Ft': {
          label: `${Number.isNaN(unit.sqft) ? '-' : unit.sqft}`,
          value: unit.sqft,
        },
        Lease: {
          label: date ? dayjs(date).format('MM/DD/YYYY') : '',
          value: date?.getTime(),
        },
        Rent: {
          label: `$${getLongNumberStr(unit.actualRent || 0)}`,
          value: unit.actualRent || 0,
          className: 'border-r border-zinc-600',
        },
      } as Record<string, ITableCell>;

      return {
        id: unit.id,
        data,
      } as ITableRow;
    });
  }, [units]);

  return (
    <div
      className="h-full min-w-[318px] bg-zinc-900"
      style={{ width: '500px' }}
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
        classNames={{
          container:
            'rounded-none border-0 border-b border-b-solid border-zinc-600',
        }}
      />
    </div>
  );
}
