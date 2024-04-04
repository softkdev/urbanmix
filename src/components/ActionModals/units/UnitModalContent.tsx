import { useEffect, useState } from 'react';

import {
  getActionItem,
  getActionItemPayload,
} from '@/shared/data/data_connector';
import {
  ActionItem,
  ActionItemPayload,
  Inspection,
} from '@/shared/interfaces/Project';

import { UnitInspectionModalContent } from './UnitInspectionModalContent';
import { UnitMakeReadyModalContent } from './UnitMakeReadyModalContent';

export type UnitModalContentProps = {
  unitName: string;
  actionId: string;
  onChangeModalOpen: (val: boolean) => void;
  onCancelAction: (ids: string[]) => void;
  onSaveAction: (actionItem: ActionItem, payload: unknown) => Promise<void>;
  onSaveInspection: (inspection: Inspection) => void;
  onReinspectionAction(): void;
};

export function UnitModalContent({
  unitName,
  actionId,
  onCancelAction,
  onSaveAction,
  onSaveInspection,
  onReinspectionAction,
  onChangeModalOpen,
}: UnitModalContentProps) {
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

  const handleApprove = async (payload: unknown) => {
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

    onChangeModalOpen(false);
  };

  const handleCancel = (ids: string[]) => {
    onCancelAction(ids);

    onChangeModalOpen(false);
  };

  if (!actionItem || !actionItemPayload) {
    return null;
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
        onCancelAction={handleCancel}
      />
      <UnitMakeReadyModalContent
        unitName={unitName}
        actionItem={actionItem}
        actionItemPayload={actionItemPayload}
        onChangeModalOpen={onChangeModalOpen}
        onApproveAction={handleApprove}
        onSaveAction={onSaveAction}
        onCancelAction={handleCancel}
      />
    </>
  );
}
