import { getActionItem } from '@/shared/data/data_connector';
import {
  Inspection,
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

import { AssignInspectorModalContent } from './AssignInspectorModalContent/AssignInspectorModalContent';
import { ScheduleInspectionModalContent } from './ScheduleInspectionModalContent/ScheduleInspectionModalContent';
import { PlanInspectionItemsModalContent } from './PlanInspectionItemsModalContent/PlanInspectionItemsModalContent';
import { SendInspectionRequestModalContent } from './SendInspectionRequestModalContent/SendInspectionRequestModalContent';
import { CheckInOnInspectionProgressModalContent } from './CheckInOnInspectionProgressModalContent/CheckInOnInspectionProgressModalContent';
import { ReviewInspectionReportModalContent } from './ReviewInspectionReportModalContent/ReviewInspectionReportModalContent';

export type UnitInspectionModalContentProps = {
  unitName: string;
  actionItem: ActionItem;
  actionItemPayload: ActionItemPayload;
  onChangeModalOpen: (val: boolean) => void;
  onCancelAction: (ids: string[]) => void;
  onApproveAction: (payload: unknown) => Promise<void>;
  onSaveAction: (actionItem: ActionItem, payload?: unknown) => Promise<void>;
  onReinspectAction(): void;
  onSaveInspection(inspection: Inspection): void;
};

export function UnitInspectionModalContent({
  unitName,
  actionItem,
  actionItemPayload,
  onChangeModalOpen,
  onCancelAction,
  onApproveAction,
  onSaveAction,
  onReinspectAction,
  onSaveInspection,
}: UnitInspectionModalContentProps) {
  const handleInspectionReadyToSend = async (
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

    const assignInspectionAction = actions.find(
      (action) => action?.title === actionTitles.assignInspector
    );
    const planInspectionAction = actions.find(
      (action) => action?.title === actionTitles.planInspectionItems
    );
    const scheduleInspectionAction = actions.find(
      (action) => action?.title === actionTitles.scheduleInspection
    );

    if (
      !assignInspectionAction ||
      !scheduleInspectionAction ||
      !planInspectionAction
    ) {
      return;
    }

    const sendInspectionAction = createUnitAction({
      projectId: actionItem.projectId,
      buildingId: actionItem.buildingId,
      unitId: actionItem.unitId,
      title: actionTitles.sendInspectionRequest,
      description: '',
      category: 'inspect',
    });

    const checkPayload: SendRequestActionPayload = {
      assignInspectionId: assignInspectionAction.id,
      planInspectionItemId: planInspectionAction.id,
      scheduleInspectionId: scheduleInspectionAction.id,
      inspectionId: null,
      isReinspection,
    };

    onSaveAction(sendInspectionAction, checkPayload);
  };

  const handleInspectionApprovedEvent = (inspectionId: string) => {
    const inspectionApprovedAction = createUnitAction({
      projectId: actionItem.projectId,
      buildingId: actionItem.buildingId,
      unitId: actionItem.unitId,
      title: actionTitles.inspectionApproved,
      description: '',
      category: 'inspect',
    });

    const approvedPayload: ApprovedActionPayload = {
      inspectionId,
    };

    onSaveAction(inspectionApprovedAction, approvedPayload);
  };

  const handleReinspectionEvent = () => {
    onSaveAction({
      ...actionItem,
      status: 'done',
    });

    onReinspectAction();

    onChangeModalOpen(false);
  };

  if (actionItem.title === actionTitles.assignInspector) {
    return (
      <AssignInspectorModalContent
        action={actionItem}
        payload={actionItemPayload.payload as AssignInspectorPayload}
        onCancelAction={onCancelAction}
        onApproveAction={async (value: AssignInspectorPayload) => {
          await onApproveAction(value);
          handleInspectionReadyToSend(
            value.relatedActionIds,
            value.isReinspection
          );
        }}
        onChangeModalOpen={onChangeModalOpen}
      />
    );
  }

  if (actionItem.title === actionTitles.scheduleInspection) {
    return (
      <ScheduleInspectionModalContent
        action={actionItem}
        payload={actionItemPayload.payload as ScheduleActionPayload}
        onCancelAction={onCancelAction}
        onApproveAction={async (value: ScheduleActionPayload) => {
          await onApproveAction(value);
          handleInspectionReadyToSend(
            value.relatedActionIds,
            value.isReinspection
          );
        }}
        onChangeModalOpen={onChangeModalOpen}
      />
    );
  }

  if (actionItem.title === actionTitles.planInspectionItems) {
    return (
      <PlanInspectionItemsModalContent
        unitName={unitName}
        action={actionItem}
        payload={actionItemPayload.payload as ReportPlanActionPayload}
        onCancelAction={onCancelAction}
        onApproveAction={async (value: ReportPlanActionPayload) => {
          await onApproveAction(value);
          handleInspectionReadyToSend(
            value.relatedActionIds,
            value.isReinspection
          );
        }}
        onChangeModalOpen={onChangeModalOpen}
      />
    );
  }

  if (actionItem.title === actionTitles.sendInspectionRequest) {
    return (
      <SendInspectionRequestModalContent
        unitName={unitName}
        action={actionItem}
        payload={actionItemPayload.payload as SendRequestActionPayload}
        onCancelAction={onCancelAction}
        onApproveAction={onApproveAction}
        onChangeModalOpen={onChangeModalOpen}
        onSaveInspection={onSaveInspection}
      />
    );
  }

  if (actionItem.title === actionTitles.checkInOnInspectionProgress) {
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

  if (actionItem.title === actionTitles.reviewInspectionReport) {
    return (
      <ReviewInspectionReportModalContent
        unitName={unitName}
        action={actionItem}
        payload={actionItemPayload.payload as ReviewActionPayload}
        onCancelAction={onCancelAction}
        onSaveInspection={onSaveInspection}
        onApproveAction={async (value: ReviewActionPayload) => {
          await onApproveAction(value);
          handleInspectionApprovedEvent(value.inspectionId);
        }}
        onReinspectAction={handleReinspectionEvent}
        onChangeModalOpen={onChangeModalOpen}
      />
    );
  }

  return null;
}
