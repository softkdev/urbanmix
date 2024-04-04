import { useEffect, useState } from 'react';

import {
  getInspectionById,
  getActionItem,
  getActionItemPayload,
} from '@/shared/data/data_connector';
import {
  ActionItem,
  ActionItemPayload,
  Inspection,
  ReviewInspectionActionPayload,
  AssignTeamPayload,
  ScheduleMakeReadyActionPayload,
  ReportMakeReadyPlanActionPayload,
} from '@/shared/interfaces/Project';
import { actionTitles } from '@/shared/constants';
import { createUnitAction } from '@/helpers/actions';

import { UnitInspectionModalContent } from './UnitInspectionModalContent';
import { UnitMakeReadyModalContent } from './UnitMakeReadyModalContent';
import { InspectionApproveModalContent } from './InspectionApproveModalContent/InspectionApproveModalContent';
import { ConsiderInspectorModalContent } from './ConsiderInspectorModalContent/ConsiderInspectorModalContent';

export type UnitModalContentProps = {
  unitName: string;
  actionId: string;
  onChangeModalOpen: (val: boolean) => void;
  onIgnoreActions: (ids: string[]) => void;
  onSaveAction: (actionItem: ActionItem, payload?: unknown) => Promise<void>;
  onSaveInspection: (inspection: Inspection) => void;
  onReinspectionAction(): void;
  onNewInspectionAction(): void;
};

export function UnitModalContent({
  unitName,
  actionId,
  onIgnoreActions,
  onSaveAction,
  onSaveInspection,
  onReinspectionAction,
  onNewInspectionAction,
  onChangeModalOpen,
}: UnitModalContentProps) {
  const [approveModalOpen, setApproveModalOpen] = useState<boolean>(false);

  const [actionItem, setActionItem] = useState<ActionItem | null>(null);
  const [actionItemPayload, setActionItemPayload] =
    useState<ActionItemPayload | null>(null);

  useEffect(() => {
    getActionItem(actionId).then((value) => {
      if (value) {
        setActionItem(value);
      }
    });

    getActionItemPayload(actionId).then((value) => {
      if (value) {
        setActionItemPayload(value);
      }
    });
  }, [actionId]);

  const handleApprove = async (payload?: unknown) => {
    if (!actionItem) {
      return;
    }

    await onSaveAction(
      {
        ...actionItem,
        updateDate: new Date(),
        status: 'done',
      },
      payload
    );
  };

  const handleMakeReadyRequiredEvent = async (inspectionId: string) => {
    if (!actionItem) {
      return;
    }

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

    const assignTeamPayload: AssignTeamPayload = {
      relatedActionIds: actionIds,
      teamId: null,
      inspectionId,
    };

    const scheduleMakeReadyActionPayload: ScheduleMakeReadyActionPayload = {
      relatedActionIds: actionIds,
      date: null,
      inspectionId,
    };

    const generateMakeReadyPlanPayload: ReportMakeReadyPlanActionPayload = {
      relatedActionIds: actionIds,
      data: inspection.conditionReport,
      inspectionId,
    };

    (
      [
        [assignTeamAction, assignTeamPayload],
        [scheduleMakeReadyAction, scheduleMakeReadyActionPayload],
        [generateMakeReadyPlanAction, generateMakeReadyPlanPayload],
      ] as [ActionItem, unknown][]
    ).forEach((data) => onSaveAction(data[0], data[1]));
  };

  const handleNewInspectionEvent = () => {
    onNewInspectionAction();
    onChangeModalOpen(false);
  };

  if (!actionItem || !actionItemPayload) {
    return null;
  }

  if (approveModalOpen) {
    return (
      <InspectionApproveModalContent
        unitName={unitName}
        action={actionItem}
        onIgnoreActions={(ids) => {
          onIgnoreActions(ids);
          onChangeModalOpen(false);
          setApproveModalOpen(false);
        }}
        onStartMakeReady={async () => {
          await handleApprove();
          handleMakeReadyRequiredEvent(
            (actionItemPayload.payload as ReviewInspectionActionPayload)
              .inspectionId
          );
          onChangeModalOpen(false);
          setApproveModalOpen(false);
        }}
        onStartLeaseAction={async () => {
          await handleApprove();
          onChangeModalOpen(false);
          setApproveModalOpen(false);
        }}
        onChangeModalOpen={onChangeModalOpen}
      />
    );
  }

  if (actionItem.title === actionTitles.considerNewInspeciton) {
    return (
      <ConsiderInspectorModalContent
        unitName={unitName}
        action={actionItem}
        onIgnoreActions={onIgnoreActions}
        onApproveAction={handleNewInspectionEvent}
        onChangeModalOpen={onChangeModalOpen}
      />
    );
  }

  return (
    <>
      <UnitInspectionModalContent
        unitName={unitName}
        actionItem={actionItem}
        actionItemPayload={actionItemPayload}
        onChangeModalOpen={onChangeModalOpen}
        onReinspectAction={onReinspectionAction}
        onSaveAction={onSaveAction}
        onSaveInspection={onSaveInspection}
        onApproveAction={handleApprove}
        onIgnoreActions={onIgnoreActions}
        onOpenApproveModal={() => setApproveModalOpen(true)}
      />
      <UnitMakeReadyModalContent
        unitName={unitName}
        actionItem={actionItem}
        actionItemPayload={actionItemPayload}
        onChangeModalOpen={onChangeModalOpen}
        onApproveAction={handleApprove}
        onSaveAction={onSaveAction}
        onIgnoreActions={onIgnoreActions}
        onOpenApproveModal={() => setApproveModalOpen(true)}
      />
    </>
  );
}
