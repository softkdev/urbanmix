import {
  InspectSubState,
  LeaseLifecycle,
  LeaseSubState,
  NoticeSubState,
  TurnoverSubState,
  DoneSubState,
} from '@/shared/enums';

export type StateCompletionStatus = {
  startedAt: Date | null;
  updatedAt: Date | null;
  completedAt: Date | null;
};

export type Show = {
  scheduledDate: Date;
  actualDate: Date;
};

export type ConditionReportItem = {
  name: string;
  category: string;
  condition: boolean;
  quality: number;
  notes: string;
  images: string[];
};

export type Inspection = {
  id: string;
  unitId: string;
  buildingId: number;
  scheduledDate: Date;
  actualDate: Date | null;
  inspectorId: string | null;
  conditionReport: ConditionReportItem[];
};

export enum UnitType {
  A = 'A',
  B = 'B',
  C = 'C',
  D = 'D',
  E = 'E',
  F = 'F',
}

export type Unit = {
  id: string;
  name: string | null;
  line: string;
  type: UnitType;
  floor: number;
  floorPlanPath: string | null;
  coverImagePath: string | null;
  modelPath: string | null;
  updatedAt: Date;
  currentState: LeaseLifecycle;
  currentSubState:
    | NoticeSubState
    | InspectSubState
    | TurnoverSubState
    | LeaseSubState
    | DoneSubState;
  meshId: string | null;
  numBedrooms: number;
  numBathrooms: number;
  sqft: number;
  affordable: 'Affordable' | 'Market';
  marketRent: number | null;

  contractSignedDate: Date | null;
  leaseStartDate: Date | null;
  scheduledMoveInDate: Date | null;
  actualMoveInDate: Date | null;

  actualRent: number | null;
  residentDeposit: number | null;
  recurringCharges: number | null;

  leaseEndDate: Date | null;
  scheduledMoveOutDate: Date | null;
  actualMoveOutDate: Date | null;

  renewalNotices: Date[];
  renewalAccepted: boolean | null;

  inspections: Inspection[];

  turnoverGCId: string | null;
  turnoverSignOffDate: Date | null;
  scheduledTurnoverStartDate: Date | null;
  actualTurnoverStartDate: Date | null;
  scheduledTurnoverCompletionDate: Date | null;
  actualTurnoverCompletionDate: Date | null;
  turnoverCost: number | null;
  turnoverPaymentDate: Date | null;

  leasePublishDate: Date | null;
  leaseOfficeId: string;
  shows: Show[];

  allStates: {
    [LeaseLifecycle.NOTICE]: Record<NoticeSubState, StateCompletionStatus>;
    [LeaseLifecycle.INSPECT]: Record<InspectSubState, StateCompletionStatus>;
    [LeaseLifecycle.TURNOVER]: Record<TurnoverSubState, StateCompletionStatus>;
    [LeaseLifecycle.LEASE]: Record<LeaseSubState, StateCompletionStatus>;
    [LeaseLifecycle.DONE]: {
      ['Occupied']: StateCompletionStatus;
    };
  };
};

export type CameraConfig = {
  target: [number, number, number];
  distance: number;
  polarAngle: number;
};

export type Building = {
  id: number;
  name: string;
  type: 'Residential' | 'Commercial' | 'Industrial';
  yearBuilt: number;
  coverImagePath: string | null;
  modelPath: string | null;
  ['3dData']: {
    cameraConf: CameraConfig;
  };
  units: Unit[];
};

export type Project = {
  id: string;
  name: string;
  address: string;
  clientName: string;
  coverImagePath: string | null;
  buildings: Building[];
};
