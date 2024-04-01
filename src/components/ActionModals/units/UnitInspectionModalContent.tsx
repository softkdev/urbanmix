import { getActionItem } from '@/shared/data/data_connector';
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
import { getConditionReportItemTemplate } from '@/components/LeaseLifecycleBar/LeaseLifecycleModal/ScheduleInspectionModal';

import { AssignInspectorModalContent } from './AssignInspectorModalContent/AssignInspectorModalContent';
import { ScheduleInspectionModalContent } from './ScheduleInspectionModalContent/ScheduleInspectionModalContent';
import { PlanInspectionItemsModalContent } from './PlanInspectionItemsModalContent/PlanInspectionItemsModalContent';
import { SendInspectionRequestModalContent } from './SendInspectionRequestModalContent/SendInspectionRequestModalContent';
import { CheckInOnInspectionProgressModalContent } from './CheckInOnInspectionProgressModalContent/CheckInOnInspectionProgressModalContent';
import { ReviewInspectionReportModalContent } from './ReviewInspectionReportModalContent/ReviewInspectionReportModalContent';

export type UnitInspectionModalContentProps = {
  unitName: string;
  numBedrooms: number;
  numBathrooms: number;
  actionItem: ActionItem;
  actionItemPayload: ActionItemPayload;
  onChangeModalOpen: (val: boolean) => void;
  onCancelAction: (ids: string[]) => void;
  onApproveAction: (payload: unknown) => Promise<void>;
  onSaveAction: (actionItem: ActionItem, payload?: unknown) => Promise<void>;
};

export function UnitInspectionModalContent({
  unitName,
  numBedrooms,
  numBathrooms,
  actionItem,
  actionItemPayload,
  onChangeModalOpen,
  onCancelAction,
  onApproveAction,
  onSaveAction,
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
    const createUnitActionByTitle = (title: string) => {
      return createUnitAction({
        projectId: actionItem.projectId,
        buildingId: actionItem.buildingId,
        unitId: actionItem.unitId,
        title,
        description: '',
        category: 'inspect',
      });
    };

    const assignInspectorAction = createUnitActionByTitle(
      actionTitles.assignInspector
    );
    const scheduleInspectionAction = createUnitActionByTitle(
      actionTitles.scheduleInspection
    );
    const planInspectionAction = createUnitActionByTitle(
      actionTitles.planInspectionItems
    );

    const actionIds = [
      assignInspectorAction.id,
      scheduleInspectionAction.id,
      planInspectionAction.id,
    ];

    const assignInspectorPayload: AssignInspectorPayload = {
      relatedActionIds: actionIds,
      inspectorId: null,
      isReinspection: true,
    };

    const scheduleActionPayload: ScheduleActionPayload = {
      relatedActionIds: actionIds,
      date: null,
      isReinspection: true,
    };

    const planInspectionPayload: ReportPlanActionPayload = {
      relatedActionIds: actionIds,
      data: getConditionReportItemTemplate(numBedrooms, numBathrooms),
      isReinspection: true,
      inspectionId: null,
    };

    (
      [
        [assignInspectorAction, assignInspectorPayload],
        [scheduleInspectionAction, scheduleActionPayload],
        [planInspectionAction, planInspectionPayload],
      ] as [ActionItem, unknown][]
    ).forEach((data) => onSaveAction(data[0], data[1]));

    onSaveAction({
      ...actionItem,
      status: 'done',
    });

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
