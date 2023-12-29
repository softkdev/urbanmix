import { LeaseLifecycle } from '@/shared/enums';

export enum NoticeSubMenu {
  SendRenewalOffer = 'Send Renewal Offer',
  ScheduleMoveOut = 'Schedule Move-out',
}

export enum InspectSubMenu {
  ScheduleInspection = 'Schedule Inspection',
  ConditionReport = 'Condition Report',
  AssignGC = 'Assign GC',
  ScheduleTurnoverStart = 'Schedule TURNOVER Start',
}

export enum TurnoverSubMenu {
  Start = 'Start',
  Complete = 'Complete',
  Pay = 'Pay',
  CompleteSignOff = 'Complete Sign Off',
}

export enum LeaseSubMenu {
  Publish = 'Publish',
  Show = 'Show',
  SignContract = 'Sign Contract',
  ScheduleMoveIn = 'Schedule Move-in',
}

export type ColumnType =
  | 'percentage'
  | 'names'
  | 'item'
  | 'money'
  | 'date'
  | 'radio';

export type Column = {
  id: string;
  label: string;
  width: number;
  type: ColumnType;
  editable?: boolean;
};

export type SubMenuStep = {
  id: NoticeSubMenu | InspectSubMenu | TurnoverSubMenu | LeaseSubMenu;
  columns: Column[];
  actionColumnIds: string[];
};

export type MenuStep = {
  id: LeaseLifecycle;
  subStep: SubMenuStep[];
};

export type LeaseLifecycleBarConfig = {
  columns: Column[];
  actionColumnIds: string[];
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
export const teamColumn: Column = columnGenerator('team', 'Team', 100, 'names');
export const totalColumn: Column = columnGenerator(
  'total',
  'Total',
  100,
  'money'
);
export const unitIdColumn: Column = columnGenerator('unitId', 'Unit ID', 100);
export const yesColumn: Column = columnGenerator('yes', 'Yes', 50, 'radio');

export const config: LeaseLifecycleBarConfig = {
  columns: [
    unitIdColumn,
    bedroomsColumn,
    bathroomsColumn,
    sqftColumn,
    leaseEndColumn,
    rentColumn,
    statusColumn,
  ],
  actionColumnIds: ['status'],
  steps: [
    {
      id: LeaseLifecycle.NOTICE,
      subStep: [
        {
          id: NoticeSubMenu.SendRenewalOffer,
          columns: [
            unitIdColumn,
            firstNoticeColumn,
            secondNoticeColumn,
            acceptedColumn,
            rejectedColumn,
          ],
          actionColumnIds: ['accepted', 'rejected'],
        },
        {
          id: NoticeSubMenu.ScheduleMoveOut,
          columns: [unitIdColumn, dateSetColumn, yesColumn, noColumn],
          actionColumnIds: ['yes', 'no'],
        },
      ],
    },
    {
      id: LeaseLifecycle.INSPECT,
      subStep: [
        {
          id: InspectSubMenu.ScheduleInspection,
          columns: [unitIdColumn, dateSetColumn, yesColumn, noColumn],
          actionColumnIds: ['yes', 'no'],
        },
        {
          id: InspectSubMenu.ConditionReport,
          columns: [unitIdColumn, dateSetColumn, yesColumn, noColumn],
          actionColumnIds: ['yes', 'no'],
        },
        {
          id: InspectSubMenu.AssignGC,
          columns: [unitIdColumn, nameColumn, inColumn, outColumn],
          actionColumnIds: ['in', 'out'],
        },
        {
          id: InspectSubMenu.ScheduleTurnoverStart,
          columns: [unitIdColumn, dateSetColumn, yesColumn, noColumn],
          actionColumnIds: ['yes', 'no'],
        },
      ],
    },
    {
      id: LeaseLifecycle.TURNOVER,
      subStep: [
        {
          id: TurnoverSubMenu.Start,
          columns: [unitIdColumn, dateColumn, teamColumn, yesColumn, noColumn],
          actionColumnIds: ['yes', 'no'],
        },
        {
          id: TurnoverSubMenu.Complete,
          columns: [unitIdColumn, dateColumn, teamColumn, yesColumn, noColumn],
          actionColumnIds: ['yes', 'no'],
        },
        {
          id: TurnoverSubMenu.Pay,
          columns: [unitIdColumn, dateColumn, totalColumn, yesColumn, noColumn],
          actionColumnIds: ['yes', 'no'],
        },
        {
          id: TurnoverSubMenu.CompleteSignOff,
          columns: [unitIdColumn, dateSetColumn, yesColumn, noColumn],
          actionColumnIds: ['yes', 'no'],
        },
      ],
    },
    {
      id: LeaseLifecycle.LEASE,
      subStep: [
        {
          id: LeaseSubMenu.Publish,
          columns: [
            unitIdColumn,
            dateColumn,
            brokerColumn,
            yesColumn,
            noColumn,
          ],
          actionColumnIds: ['yes', 'no'],
        },
        {
          id: LeaseSubMenu.Show,
          columns: [
            unitIdColumn,
            dateColumn,
            brokerColumn,
            yesColumn,
            noColumn,
          ],
          actionColumnIds: ['yes', 'no'],
        },
        {
          id: LeaseSubMenu.SignContract,
          columns: [unitIdColumn, dateColumn, rentColumn, yesColumn, noColumn],
          actionColumnIds: ['yes', 'no'],
        },
        {
          id: LeaseSubMenu.ScheduleMoveIn,
          columns: [unitIdColumn, dateSetColumn, yesColumn, noColumn],
          actionColumnIds: ['yes', 'no'],
        },
      ],
    },
    {
      id: LeaseLifecycle.DONE,
      subStep: [],
    },
  ],
};
