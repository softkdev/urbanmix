import {
  LeaseLifecycle,
  NoticeSubState,
  InspectSubState,
  TurnoverSubState,
  LeaseSubState,
} from '@/shared/enums';
import {
  unitIdColumn,
  bedroomsColumn,
  bathroomsColumn,
  sqftColumn,
  leaseEndColumn,
  rentColumn,
  statusColumn,
  firstNoticeColumn,
  secondNoticeColumn,
  acceptedColumn,
  rejectedColumn,
  yesColumn,
  noColumn,
  dateSetColumn,
  nameColumn,
  dateColumn,
  totalColumn,
  brokerColumn,
  teamColumn,
} from '../config';

function generateLeaseLifecycleRows(row: number) {
  const rows: Record<string, string | string[] | boolean | number | Date>[] =
    [];

  for (let i = 0; i < row; i += 1) {
    rows.push({
      [unitIdColumn.id]: `2A_${i}`,
      [bedroomsColumn.id]: 3,
      [bathroomsColumn.id]: 2,
      [sqftColumn.id]: 976,
      [leaseEndColumn.id]: new Date(),
      [rentColumn.id]: 3200,
      [statusColumn.id]: Math.floor(Math.random() * 100),
    });
  }

  return rows;
}

function generateSendRenewalOffer(row: number) {
  const rows: Record<string, string | string[] | boolean | number | Date>[] =
    [];

  for (let i = 0; i < row; i += 1) {
    const accpeted = Math.floor(Math.random() * 2) > 1;

    rows.push({
      [unitIdColumn.id]: `2A_${i}`,
      [firstNoticeColumn.id]: new Date(),
      [secondNoticeColumn.id]: new Date(),
      [acceptedColumn.id]: accpeted,
      [rejectedColumn.id]: !accpeted,
    });
  }

  return rows;
}

function generateScheduleMoveOut(row: number) {
  const rows: Record<string, string | string[] | boolean | number | Date>[] =
    [];

  for (let i = 0; i < row; i += 1) {
    const yes = Math.floor(Math.random() * 2) > 1;

    rows.push({
      [unitIdColumn.id]: `2A_${i}`,
      [dateSetColumn.id]: new Date(),
      [yesColumn.id]: yes,
      [noColumn.id]: !yes,
    });
  }

  return rows;
}

function generateAssignGC(row: number) {
  const rows: Record<string, string | string[] | boolean | number | Date>[] =
    [];

  for (let i = 0; i < row; i += 1) {
    const yes = Math.floor(Math.random() * 2) > 1;

    rows.push({
      [unitIdColumn.id]: `2A_${i}`,
      [nameColumn.id]: ['K', 'D', 'S'],
      [yesColumn.id]: yes,
      [noColumn.id]: !yes,
    });
  }

  return rows;
}

function generateStart(row: number) {
  const rows: Record<string, string | string[] | boolean | number | Date>[] =
    [];

  for (let i = 0; i < row; i += 1) {
    const yes = Math.floor(Math.random() * 2) > 1;

    rows.push({
      [unitIdColumn.id]: `2A_${i}`,
      [dateColumn.id]: new Date(),
      [teamColumn.id]: ['K', 'D', 'S'],
      [yesColumn.id]: yes,
      [noColumn.id]: !yes,
    });
  }

  return rows;
}

function generatePay(row: number) {
  const rows: Record<string, string | string[] | boolean | number | Date>[] =
    [];

  for (let i = 0; i < row; i += 1) {
    const yes = Math.floor(Math.random() * 2) > 1;

    rows.push({
      [unitIdColumn.id]: `2A_${i}`,
      [dateColumn.id]: new Date(),
      [totalColumn.id]: '$10000',
      [yesColumn.id]: yes,
      [noColumn.id]: !yes,
    });
  }

  return rows;
}

function generatePublish(row: number) {
  const rows: Record<string, string | string[] | boolean | number | Date>[] =
    [];

  for (let i = 0; i < row; i += 1) {
    const yes = Math.floor(Math.random() * 2) > 1;

    rows.push({
      [unitIdColumn.id]: `2A_${i}`,
      [dateColumn.id]: new Date(),
      [brokerColumn.id]: 'StreetEasy',
      [yesColumn.id]: yes,
      [noColumn.id]: !yes,
    });
  }

  return rows;
}

function generateSignContract(row: number) {
  const rows: Record<string, string | string[] | boolean | number | Date>[] =
    [];

  for (let i = 0; i < row; i += 1) {
    const yes = Math.floor(Math.random() * 2) > 1;

    rows.push({
      [unitIdColumn.id]: `2A_${i}`,
      [dateColumn.id]: new Date(),
      [rentColumn.id]: '$5,500',
      [yesColumn.id]: yes,
      [noColumn.id]: !yes,
    });
  }

  return rows;
}

export const rowsByMenu: Record<
  | NoticeSubState
  | InspectSubState
  | TurnoverSubState
  | LeaseSubState
  | LeaseLifecycle,
  Record<string, string | string[] | boolean | number | Date>[]
> = {
  [LeaseLifecycle.NOTICE]: generateLeaseLifecycleRows(4),
  [NoticeSubState.SendRenewalOffer]: generateSendRenewalOffer(4),
  [NoticeSubState.ScheduleMoveOut]: generateScheduleMoveOut(4),
  [LeaseLifecycle.INSPECT]: generateLeaseLifecycleRows(4),
  [InspectSubState.ScheduleInspection]: generateScheduleMoveOut(4),
  [InspectSubState.ConditionReport]: generateScheduleMoveOut(4),
  [InspectSubState.AssignGC]: generateAssignGC(4),
  [InspectSubState.ScheduleTurnoverStart]: generateScheduleMoveOut(4),
  [LeaseLifecycle.TURNOVER]: generateLeaseLifecycleRows(4),
  [TurnoverSubState.Start]: generateStart(4),
  [TurnoverSubState.Complete]: generateStart(4),
  [TurnoverSubState.Pay]: generatePay(4),
  [TurnoverSubState.CompleteSignOff]: generateScheduleMoveOut(4),
  [LeaseLifecycle.LEASE]: generateLeaseLifecycleRows(4),
  [LeaseSubState.Publish]: generatePublish(4),
  [LeaseSubState.Show]: generatePublish(4),
  [LeaseSubState.SignContract]: generateSignContract(4),
  [LeaseSubState.ScheduleMoveIn]: generateScheduleMoveOut(4),
  [LeaseLifecycle.DONE]: generateLeaseLifecycleRows(4),
};
