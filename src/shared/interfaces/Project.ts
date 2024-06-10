import {
  InspectSubState,
  LeaseLifecycle,
  LeaseSubState,
  NoticeSubState,
  TurnoverSubState,
  InspectionStatus,
} from '@/shared/enums';
import { SubStateType } from '@/components/LeaseLifecycleBar/config';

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
  roomType: string;
  condition: boolean | null;
  amount: number;
  quality: number;
  group: string;
  images: {
    note: string;
    image: string;
  }[];
};

export type Inspection = {
  id: string;
  unitId: string;
  buildingId: number;
  scheduledDate: Date | null;
  updateDate: Date;
  createDate: Date;
  actualDate: Date | null;
  inspectorId: string | null;
  inspectorName: string | null;
  status: InspectionStatus;
  conditionReport: ConditionReportItem[];
  notes: string;
};

export type Unit = {
  id: string;
  projectId: string;
  buildingId: number;
  name: string | null;
  line: string;
  type: string;
  floor: number;
  floorPlanPath: string | null;
  coverImagePath: string | null;
  modelPath: string | null;
  '3dScanPath': string | null;
  updatedAt: Date;
  currentState: LeaseLifecycle | LeaseLifecycle[];
  currentSubState: SubStateType;
  meshId: string | null;
  numBedrooms: number;
  numBathrooms: number;
  sqft: number;
  affordable: boolean;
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

  lastInspectionId: number;

  files:
    | {
        name: string;
        url: string;
      }[]
    | null;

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

// unitCnt[LeaseLifecycle.Notice]['A'] = 10
export type UnitSummary = {
  unitCnt: Record<LeaseLifecycle, Record<string, number>>;
  affordableRent: {
    sumOfAffordableRent: number;
    sumOfSQFT: number;
    units: number;
  };
  marketRent: {
    sumOfMarketRent: number;
    sumOfSQFT: number;
    units: number;
  };
  summariesByType: Record<
    string,
    { units: number; avgMarketPrice: number; avgAffordablePrice: number }
  >;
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
  floors: number | null;
  unitSummary: UnitSummary;
};

export type Project = {
  id: string;
  name: string;
  address: string;
  clientName: string;
  coverImagePath: string | null;
  buildings: Building[];
};

export type TeamUser = {
  email: string;
  name: string;
  role: 'DM' | 'EX';
};

export type Team = {
  name: string;
  users: TeamUser[];
  projectIds: string[];
};

export type ActionItemCategory = 'inspect' | 'makeReady' | 'lease' | 'general';
export type ActionItemStatus = 'done' | 'ignored' | 'active' | 'future';

export type ActionItem = {
  id: string;
  projectId: string;
  buildingId: number;
  unitId: string;
  title: string;
  description: string;
  severtity: 'regular' | 'urgent';
  dueDate: Date;
  startDate: Date;
  updateDate: Date;
  createDate: Date;
  reminderFrequency: number; // number of days between reminders
  status: ActionItemStatus;
  category: ActionItemCategory;
};

// temporary solution for action item payload
export type ActionItemPayload = {
  id: string; // id is same as action_item_id
  payload: unknown;
};

export type InspectionActionPayload = {
  isReinspection: boolean;
  inspectionId: string;
};

export type AssignInspectorPayload = InspectionActionPayload & {
  relatedActionIds: string[];
};

export type ScheduleInspectionActionPayload = InspectionActionPayload & {
  relatedActionIds: string[];
};

export type ReportInspectionPlanActionPayload = InspectionActionPayload & {
  relatedActionIds: string[];
  data: ConditionReportItem[];
};

export type SendInspectionRequestActionPayload = InspectionActionPayload;

export type CheckInOnInspectionProgressActionPayload = InspectionActionPayload;

export type ReviewInspectionActionPayload = InspectionActionPayload;

export type AssignTeamPayload = {
  relatedActionIds: string[];
  teamId: string | null;
};

export type ScheduleMakeReadyActionPayload = {
  relatedActionIds: string[];
  scheduledDate: Date | null;
};

export type ReportMakeReadyPlanActionPayload = {
  relatedActionIds: string[];
  data: ConditionReportItem[];
};

export type SendMakeReadyRequestActionPayload = {
  scheduledDate: Date;
  teamId: string;
};

export type CheckInOnMakeReadyProgressActionPayload = {
  scheduledDate: Date;
  teamId: string;
};

export type ReviewMakeReadyActionPayload = {
  scheduledDate: Date;
  teamId: string;
  data: ConditionReportItem[];
};
