import { ReactNode } from 'react';

import {
  LeaseLifecycle,
  NoticeSubState,
  InspectSubState,
  TurnoverSubState,
  LeaseSubState,
  DoneSubState,
} from '@/shared/enums';

export type ColumnType =
  | 'percentage'
  | 'names'
  | 'item'
  | 'money'
  | 'date'
  | 'radio'
  | 'component';

export type ColumnDataType = string[] | Date | ReactNode | JSX.Element;
export type RowDataType = Record<string, ColumnDataType> & { key: string };

export type Column = {
  id: string;
  label: string;
  width: number;
  type: ColumnType;
  editable?: boolean;
};

export type SubStateType =
  | NoticeSubState
  | InspectSubState
  | TurnoverSubState
  | LeaseSubState
  | DoneSubState;

export const subStateMap = {
  [LeaseLifecycle.NOTICE]: NoticeSubState,
  [LeaseLifecycle.INSPECT]: InspectSubState,
  [LeaseLifecycle.TURNOVER]: TurnoverSubState,
  [LeaseLifecycle.LEASE]: LeaseSubState,
  [LeaseLifecycle.DONE]: DoneSubState,
};

export type SubMenuStep = {
  id: SubStateType;
  columns: Column[];
  actionColumnIds: string[];
  tableMode: 'standard' | 'headless';
};

export type MenuStep = {
  id: LeaseLifecycle;
  subSteps: SubMenuStep[];
};

export type LeaseLifecycleBarConfig = {
  columns: Column[];
  actionColumnIds: string[];
  tableMode: 'standard' | 'headless';
  steps: MenuStep[];
};

function columnGenerator(
  id: string,
  label: string,
  width: number,
  type: ColumnType = 'item',
  editable?: boolean
): Column {
  return {
    id,
    label,
    width,
    type,
    editable,
  };
}

export const acceptedColumn: Column = columnGenerator(
  'accepted',
  'Accepted',
  80,
  'radio'
);
export const bathroomsColumn: Column = columnGenerator(
  'bathRooms',
  'Baths',
  70
);
export const bedroomsColumn: Column = columnGenerator('bedRooms', 'BR', 50);
export const brokerColumn: Column = columnGenerator('broker', 'Broker', 100);
export const completedAtColumn: Column = columnGenerator(
  'completedAt',
  'Date',
  100,
  'date'
);
export const dateSetColumn: Column = columnGenerator(
  'dateSet',
  'Date Set',
  100,
  'date'
);
export const dateColumn: Column = columnGenerator('date', 'Date', 100, 'date');
export const firstNoticeColumn: Column = columnGenerator(
  'firstNotice',
  '1st Notice',
  100,
  'date'
);
export const inColumn: Column = columnGenerator('in', 'In', 50, 'radio');
export const leaseEndColumn: Column = columnGenerator(
  'leaseEnd',
  'Lease End',
  150,
  'date'
);
export const rejectedColumn: Column = columnGenerator(
  'rejected',
  'Rejected',
  80,
  'radio'
);
export const rentColumn: Column = columnGenerator('rent', 'Rent', 70, 'money');
export const nameColumn: Column = columnGenerator('name', 'Name', 100, 'names');
export const noColumn: Column = columnGenerator('no', 'No', 50, 'radio');
export const outColumn: Column = columnGenerator('out', 'Out', 50, 'radio');
export const secondNoticeColumn: Column = columnGenerator(
  'second Notice',
  '2nd Notice',
  100,
  'date'
);
export const sqftColumn: Column = columnGenerator('sqFt', 'SqFt', 70);
export const statusColumn: Column = columnGenerator(
  'status',
  'Status',
  110,
  'percentage'
);
export const startedAtColumn: Column = columnGenerator(
  'startedAt',
  'Started At',
  100,
  'date'
);
export const teamColumn: Column = columnGenerator('team', 'Team', 100, 'names');
export const totalColumn: Column = columnGenerator(
  'total',
  'Total',
  100,
  'money'
);
export const unitIdColumn: Column = columnGenerator('unitId', 'Unit ID', 100);
export const updatedAtColumn: Column = columnGenerator(
  'updatedAt',
  'Updated At',
  100,
  'date'
);
export const yesColumn: Column = columnGenerator('yes', 'Yes', 50, 'radio');

export const headlessColumn: Column = columnGenerator(
  'headlessColumn',
  '',
  100,
  'component'
);

export const goToUnitColumn: Column = columnGenerator(
  'goToUnitColumn',
  '',
  50,
  'component'
);
