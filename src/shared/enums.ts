export enum LeaseLifecycle {
  NOTICE = 'NOTICE',
  INSPECT = 'INSPECT',
  TURNOVER = 'TURNOVER',
  LEASE = 'LEASE',
  DONE = 'DONE',
}

export enum NoticeSubState {
  SendRenewalOffer = 'Send Renewal Offer',
  ScheduleMoveOut = 'Schedule Move-out',
}

export enum InspectSubState {
  ScheduleInspection = 'Schedule Inspection',
  ConditionReport = 'Condition Report',
  AssignGC = 'Assign GC',
  ScheduleTurnoverStart = 'Schedule TURNOVER Start',
}

export enum TurnoverSubState {
  Start = 'Start',
  Complete = 'Complete',
  Pay = 'Pay',
  CompleteSignOff = 'Complete Sign Off',
}

export enum LeaseSubState {
  Publish = 'Publish',
  Show = 'Show',
  SignContract = 'Sign Contract',
  ScheduleMoveIn = 'Schedule Move-in',
}

export enum DoneSubState {
  Occupied = 'Occupied',
}

export enum InspectionStatus {
  Draft = 'Draft',
  Scheduled = 'Scheduled',
  InProgress = 'In Progress',
  PendingReview = 'Pending Review',
  RequireReinspection = 'Require Reinspection',
  Approved = 'Approved',
  Denied = 'Denied',
}

export enum AnalyzingFilter {
  None = 'None',
  Rent = 'Rent',
  RentBySQFT = 'Rent/sqft',
}
