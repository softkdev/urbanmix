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
  InspectionActionPayload,
} from '@/shared/interfaces/Project';
import { actionTitles } from '@/shared/constants';
import { InspectionStatus } from '@/shared/enums';

import { UnitInspectionModalContent } from './UnitInspectionModalContent';
import { UnitMakeReadyModalContent } from './UnitMakeReadyModalContent';
import { InspectionApproveModalContent } from './InspectionApproveModalContent/InspectionApproveModalContent';
import { ConsiderInspectorModalContent } from './ConsiderInspectorModalContent/ConsiderInspectorModalContent';
import { UnitLeaseModalContent } from './UnitLeaseModalContent';
import { UnitGeneralModalContent } from './UnitGeneralModalContent';

export type UnitModalContentProps = {
  readonly?: boolean;
  projectName: string;
  projectAddress: string;
  unitName?: string;
  actionId: string;
  onChangeModalOpen: (val: boolean) => void;
  onIgnoreActions: (ids: string[]) => void;
  onSaveAction: (actionItem: ActionItem, payload?: unknown) => Promise<void>;
  onSaveInspection: (inspection: Inspection) => void;
  onReinspectionAction(): void;
  onNewInspectionAction(): void;
  onNewMakeReadyAction(): void;
  onSetNewTenant: (payload: { scheduledDate: Date; rent: number }) => void;
};

export function UnitModalContent({
  readonly,
  projectName,
  projectAddress,
  unitName,
  actionId,
  onIgnoreActions,
  onSaveAction,
  onSaveInspection,
  onReinspectionAction,
  onNewInspectionAction,
  onChangeModalOpen,
  onNewMakeReadyAction,
  onSetNewTenant,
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

  const handleInspectionApproveIgnore = async (ids: string[]) => {
    if (!actionItemPayload || !actionItem) {
      return;
    }

    const inspection = await getInspectionById(
      actionItem.projectId,
      actionItem.unitId,
      (actionItemPayload.payload as InspectionActionPayload).inspectionId
    );

    if (!inspection) {
      return;
    }

    onSaveInspection({
      ...inspection,
      status: InspectionStatus.Denied,
      updateDate: new Date(),
    });

    onIgnoreActions(ids);
    onChangeModalOpen(false);
    setApproveModalOpen(false);
  };

  const handleNewInspectionEvent = () => {
    onNewInspectionAction();
    onChangeModalOpen(false);
  };

  if (actionItem && actionItem.title === actionTitles.considerNewInspeciton) {
    return (
      <ConsiderInspectorModalContent
        unitName={unitName || actionItem.unitId}
        action={actionItem}
        onIgnoreActions={onIgnoreActions}
        onApproveAction={handleNewInspectionEvent}
        onChangeModalOpen={onChangeModalOpen}
        readonly={readonly}
      />
    );
  }

  if (!actionItem) {
    return null;
  }

  if (approveModalOpen) {
    return (
      <InspectionApproveModalContent
        unitName={unitName || actionItem.unitId}
        action={actionItem}
        onIgnoreActions={handleInspectionApproveIgnore}
        onStartMakeReady={async () => {
          await handleApprove();
          onNewMakeReadyAction();

          const inspection = await getInspectionById(
            actionItem.projectId,
            actionItem.unitId,
            (actionItemPayload!.payload as ReviewInspectionActionPayload)
              .inspectionId
          );

          if (!inspection) {
            return;
          }

          onSaveInspection({
            ...inspection,
            status: InspectionStatus.Approved,
            updateDate: new Date(),
          });
          onChangeModalOpen(false);
          setApproveModalOpen(false);
        }}
        onStartLeaseAction={async () => {
          await handleApprove();
          const inspection = await getInspectionById(
            actionItem.projectId,
            actionItem.unitId,
            (actionItemPayload!.payload as InspectionActionPayload).inspectionId
          );

          if (!inspection) {
            return;
          }

          onSaveInspection({
            ...inspection,
            status: InspectionStatus.Approved,
            updateDate: new Date(),
          });
          onChangeModalOpen(false);
          setApproveModalOpen(false);
        }}
        onChangeModalOpen={onChangeModalOpen}
      />
    );
  }

  return (
    <>
      {actionItemPayload && actionItem.category === 'inspect' && (
        <UnitInspectionModalContent
          projectName={projectName}
          projectAddress={projectAddress}
          unitName={unitName || actionItem.unitId}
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
      )}
      {actionItemPayload && (
        <UnitMakeReadyModalContent
          unitName={unitName || actionItem.unitId}
          actionItem={actionItem}
          actionItemPayload={actionItemPayload}
          onChangeModalOpen={onChangeModalOpen}
          onApproveAction={handleApprove}
          onSaveAction={onSaveAction}
          onIgnoreActions={onIgnoreActions}
          onOpenApproveModal={() => setApproveModalOpen(true)}
        />
      )}
      <UnitLeaseModalContent
        actionItem={actionItem}
        onChangeModalOpen={onChangeModalOpen}
        onApproveAction={handleApprove}
        onSaveAction={onSaveAction}
        onIgnoreActions={onIgnoreActions}
        onSetNewTenant={onSetNewTenant}
      />
      <UnitGeneralModalContent
        actionItem={actionItem}
        onChangeModalOpen={onChangeModalOpen}
        onApproveAction={handleApprove}
        onIgnoreActions={onIgnoreActions}
      />
    </>
  );
}
