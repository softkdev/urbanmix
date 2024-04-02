import {
  getActionItem,
  getActionItemPayload,
  getInspectionById,
} from '@/shared/data/data_connector';
import {
  ActionItem,
  ActionItemPayload,
  AssignInspectorPayload,
  CheckInOnProgressActionPayload,
  ApprovedActionPayload,
  ReviewActionPayload,
  ReportPlanActionPayload,
  ScheduleActionPayload,
  SendRequestActionPayload,
} from '@/shared/interfaces/Project';
import { actionTitles } from '@/shared/constants';
import { createUnitAction } from '@/helpers/actions';

import { InspectionApproveModalContent } from './InspectionApproveModalContent/InspectionApproveModalContent';
import { AssignInspectorModalContent } from './AssignInspectorModalContent/AssignInspectorModalContent';
import { ScheduleInspectionModalContent } from './ScheduleInspectionModalContent/ScheduleInspectionModalContent';
import { PlanInspectionItemsModalContent } from './PlanInspectionItemsModalContent/PlanInspectionItemsModalContent';
import { SendInspectionRequestModalContent } from './SendInspectionRequestModalContent/SendInspectionRequestModalContent';
import { CheckInOnInspectionProgressModalContent } from './CheckInOnInspectionProgressModalContent/CheckInOnInspectionProgressModalContent';
import { ReviewInspectionReportModalContent } from './ReviewInspectionReportModalContent/ReviewInspectionReportModalContent';

export type UnitMakeReadyModalContentProps = {
  unitName: string;
  actionItem: ActionItem;
  actionItemPayload: ActionItemPayload;
  onChangeModalOpen: (val: boolean) => void;
  onCancelAction: (ids: string[]) => void;
  onApproveAction: (payload: unknown) => Promise<void>;
  onSaveAction: (actionItem: ActionItem, payload?: unknown) => Promise<void>;
};

export function UnitMakeReadyModalContent({
  unitName,
  actionItem,
  actionItemPayload,
  onChangeModalOpen,
  onCancelAction,
  onApproveAction,
  onSaveAction,
}: UnitMakeReadyModalContentProps) {
  const handleMakeReadyReadyToSend = async (
    ids: string[],
    isReinspection: boolean
  ) => {
    const actionPromises = ids.map((id: string) => {
      return getActionItem(id);
    });

    const actions = await Promise.all(actionPromises);

    if (actions.find((action) => action === null || action.status !== 'done')) {
      return;
    }

    const assignTeamAction = actions.find(
      (action) => action?.title === actionTitles.assignTeam
    );
    const generateMakeReadyPlanAction = actions.find(
      (action) => action?.title === actionTitles.generateMakeReadyPlan
    );
    const scheduleMakeReadyAction = actions.find(
      (action) => action?.title === actionTitles.scheduleMakeReady
    );

    if (
      !assignTeamAction ||
      !generateMakeReadyPlanAction ||
      !scheduleMakeReadyAction
    ) {
      return;
    }

    const generateMakeReadyPlanActionPayload = await getActionItemPayload(
      generateMakeReadyPlanAction.id
    );

    const sendMakeReadyAction = createUnitAction({
      projectId: actionItem.projectId,
      buildingId: actionItem.buildingId,
      unitId: actionItem.unitId,
      title: actionTitles.sendMakeReadyRequest,
      description: '',
      category: 'makeReady',
    });

    const checkPayload: SendRequestActionPayload = {
      assignInspectionId: assignTeamAction.id,
      planInspectionItemId: generateMakeReadyPlanAction.id,
      scheduleInspectionId: scheduleMakeReadyAction.id,
      inspectionId: (
        generateMakeReadyPlanActionPayload?.payload as ReportPlanActionPayload
      ).inspectionId,
      isReinspection,
    };

    onSaveAction(sendMakeReadyAction, checkPayload);
  };

  const handleMakeReadyRequiredEvent = async (
    inspectionId: string,
    rejected: boolean
  ) => {
    const inspection = await getInspectionById(
      actionItem.projectId,
      actionItem.unitId,
      inspectionId
    );

    if (!inspection) {
      return;
    }

    const createUnitActionByTitle = (title: string) => {
      return createUnitAction({
        projectId: actionItem.projectId,
        buildingId: actionItem.buildingId,
        unitId: actionItem.unitId,
        title,
        description: '',
        category: 'makeReady',
      });
    };

    const assignTeamAction = createUnitActionByTitle(actionTitles.assignTeam);
    const scheduleMakeReadyAction = createUnitActionByTitle(
      actionTitles.scheduleMakeReady
    );
    const generateMakeReadyPlanAction = createUnitActionByTitle(
      actionTitles.generateMakeReadyPlan
    );

    const actionIds = [
      assignTeamAction.id,
      scheduleMakeReadyAction.id,
      generateMakeReadyPlanAction.id,
    ];

    const assignTeamPayload: AssignInspectorPayload = {
      relatedActionIds: actionIds,
      inspectorId: null,
      isReinspection: rejected,
    };

    const scheduleMakeReadyActionPayload: ScheduleActionPayload = {
      relatedActionIds: actionIds,
      date: null,
      isReinspection: rejected,
    };

    const generateMakeReadyPlanPayload: ReportPlanActionPayload = {
      relatedActionIds: actionIds,
      data: inspection.conditionReport,
      inspectionId,
      isReinspection: rejected,
    };

    (
      [
        [assignTeamAction, assignTeamPayload],
        [scheduleMakeReadyAction, scheduleMakeReadyActionPayload],
        [generateMakeReadyPlanAction, generateMakeReadyPlanPayload],
      ] as [ActionItem, unknown][]
    ).forEach((data) => onSaveAction(data[0], data[1]));

    onChangeModalOpen(false);
  };

  const handleMakeReadyApprovedEvent = (inspectionId: string) => {
    const makeReadyApprovedAction = createUnitAction({
      projectId: actionItem.projectId,
      buildingId: actionItem.buildingId,
      unitId: actionItem.unitId,
      title: actionTitles.makeReadyApproved,
      description: '',
      category: 'makeReady',
    });

    const approvedPayload: ApprovedActionPayload = {
      inspectionId,
    };

    onSaveAction(makeReadyApprovedAction, approvedPayload);
  };

  if (actionItem.title === actionTitles.inspectionApproved) {
    return (
      <InspectionApproveModalContent
        unitName={unitName}
        action={actionItem}
        payload={actionItemPayload.payload as ApprovedActionPayload}
        onCancelAction={onCancelAction}
        onApproveAction={async (value: ApprovedActionPayload) => {
          await onApproveAction(value);
          handleMakeReadyRequiredEvent(value.inspectionId, false);
        }}
        onStartLeaseAction={() => {}}
        onChangeModalOpen={onChangeModalOpen}
      />
    );
  }

  if (actionItem.title === actionTitles.assignTeam) {
    return (
      <AssignInspectorModalContent
        action={actionItem}
        payload={actionItemPayload.payload as AssignInspectorPayload}
        onCancelAction={onCancelAction}
        onApproveAction={async (value: AssignInspectorPayload) => {
          await onApproveAction(value);
          handleMakeReadyReadyToSend(
            value.relatedActionIds,
            value.isReinspection
          );
        }}
        onChangeModalOpen={onChangeModalOpen}
      />
    );
  }

  if (actionItem.title === actionTitles.scheduleMakeReady) {
    return (
      <ScheduleInspectionModalContent
        action={actionItem}
        payload={actionItemPayload.payload as ScheduleActionPayload}
        onCancelAction={onCancelAction}
        onApproveAction={async (value: ScheduleActionPayload) => {
          await onApproveAction(value);
          handleMakeReadyReadyToSend(
            value.relatedActionIds,
            value.isReinspection
          );
        }}
        onChangeModalOpen={onChangeModalOpen}
      />
    );
  }

  if (actionItem.title === actionTitles.generateMakeReadyPlan) {
    return (
      <PlanInspectionItemsModalContent
        unitName={unitName}
        action={actionItem}
        payload={actionItemPayload.payload as ReportPlanActionPayload}
        onCancelAction={onCancelAction}
        onApproveAction={async (value: ReportPlanActionPayload) => {
          await onApproveAction(value);
          handleMakeReadyReadyToSend(
            value.relatedActionIds,
            value.isReinspection
          );
        }}
        onChangeModalOpen={onChangeModalOpen}
      />
    );
  }

  if (actionItem.title === actionTitles.generateMakeReadyPlan) {
    return (
      <PlanInspectionItemsModalContent
        unitName={unitName}
        action={actionItem}
        payload={actionItemPayload.payload as ReportPlanActionPayload}
        onCancelAction={onCancelAction}
        onApproveAction={async (value: ReportPlanActionPayload) => {
          await onApproveAction(value);
          handleMakeReadyReadyToSend(
            value.relatedActionIds,
            value.isReinspection
          );
        }}
        onChangeModalOpen={onChangeModalOpen}
      />
    );
  }

  if (actionItem.title === actionTitles.sendMakeReadyRequest) {
    return (
      <SendInspectionRequestModalContent
        unitName={unitName}
        action={actionItem}
        payload={actionItemPayload.payload as SendRequestActionPayload}
        onCancelAction={onCancelAction}
        onApproveAction={onApproveAction}
        onChangeModalOpen={onChangeModalOpen}
        onSaveInspection={() => {}}
      />
    );
  }

  if (actionItem.title === actionTitles.checkInOnMakeReadyProgress) {
    return (
      <CheckInOnInspectionProgressModalContent
        unitName={unitName}
        action={actionItem}
        payload={actionItemPayload.payload as CheckInOnProgressActionPayload}
        onCancelAction={onCancelAction}
        onApproveAction={onApproveAction}
        onChangeModalOpen={onChangeModalOpen}
      />
    );
  }

  if (actionItem.title === actionTitles.reviewMakeReadyReport) {
    return (
      <ReviewInspectionReportModalContent
        unitName={unitName}
        action={actionItem}
        payload={actionItemPayload.payload as ReviewActionPayload}
        onCancelAction={onCancelAction}
        onApproveAction={async (value: ReviewActionPayload) => {
          await onApproveAction(value);
          handleMakeReadyApprovedEvent(value.inspectionId);
        }}
        onReinspectAction={() =>
          handleMakeReadyRequiredEvent(
            (actionItemPayload.payload as ReviewActionPayload).inspectionId,
            true
          )
        }
        onSaveInspection={() => {}}
        onChangeModalOpen={onChangeModalOpen}
      />
    );
  }

  if (actionItem.title === actionTitles.makeReadyApproved) {
    return (
      <InspectionApproveModalContent
        unitName={unitName}
        action={actionItem}
        payload={actionItemPayload.payload as ApprovedActionPayload}
        onCancelAction={onCancelAction}
        onApproveAction={async (value: ApprovedActionPayload) => {
          await onApproveAction(value);
        }}
        onStartLeaseAction={() => {}}
        onChangeModalOpen={onChangeModalOpen}
      />
    );
  }

  return null;
}
