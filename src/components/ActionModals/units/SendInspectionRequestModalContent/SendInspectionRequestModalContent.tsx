import { useEffect, useState } from 'react';
import { Stack, Typography } from '@mui/material';
import dayjs from 'dayjs';
import { v4 as uuidv4 } from 'uuid';

import {
  ActionItem,
  Inspection,
  AssignInspectorPayload,
  ReportPlanActionPayload,
  ScheduleActionPayload,
  SendRequestActionPayload,
} from '@/shared/interfaces/Project';
import { getActionItemPayload } from '@/shared/data/data_connector';
import { convertPseudoDateToRealDate } from '@/helpers/common';
import { InspectionStatus } from '@/shared/enums';

import { ConfirmButtons } from '@/components/shared/ConfirmButtons/ConfirmButtons';
import { ModalContent } from '../../containers/ModalContent';

export type SendInspectionRequestModalContentProps = {
  unitName: string;
  action: ActionItem;
  payload: SendRequestActionPayload;
  onCancelAction: (ids: string[]) => void;
  onApproveAction: (val: SendRequestActionPayload) => void;
  onSaveInspection: (inspection: Inspection) => void;
  onChangeModalOpen: (val: boolean) => void;
};

export function SendInspectionRequestModalContent({
  unitName,
  action,
  payload,
  onCancelAction,
  onApproveAction,
  onSaveInspection,
  onChangeModalOpen,
}: SendInspectionRequestModalContentProps) {
  const [schedulePayload, setSchedulePayload] =
    useState<ScheduleActionPayload | null>(null);
  const [assignInspectorPayload, setAssignInspectorPayload] =
    useState<AssignInspectorPayload | null>(null);
  const [planInspectionPayload, setPlanInspectionPayload] =
    useState<ReportPlanActionPayload | null>(null);

  useEffect(() => {
    getActionItemPayload(payload.assignInspectionId).then((value) => {
      if (value) {
        setAssignInspectorPayload(value.payload as AssignInspectorPayload);
      }
    });
    getActionItemPayload(payload.scheduleInspectionId).then((value) => {
      if (value) {
        setSchedulePayload(value.payload as ScheduleActionPayload);
      }
    });
    getActionItemPayload(payload.planInspectionItemId).then((value) => {
      if (value) {
        setPlanInspectionPayload(value.payload as ReportPlanActionPayload);
      }
    });
  }, [
    payload.assignInspectionId,
    payload.planInspectionItemId,
    payload.scheduleInspectionId,
  ]);

  const handleCancelAction = () => {
    onCancelAction([
      payload.assignInspectionId,
      payload.planInspectionItemId,
      payload.scheduleInspectionId,
    ]);
  };

  const handleSubmit = () => {
    const scheduledDate = convertPseudoDateToRealDate(schedulePayload?.date);
    const inspectorId = assignInspectorPayload?.inspectorId;

    if (!scheduledDate || !inspectorId || !planInspectionPayload) {
      return;
    }

    const inspectionId = uuidv4();

    onSaveInspection({
      id: inspectionId,
      unitId: action.unitId,
      buildingId: action.buildingId,
      scheduledDate,
      actualDate: null,
      inspectorId,
      createDate: new Date(),
      updateDate: new Date(),
      status: InspectionStatus.Scheduled,
      conditionReport: planInspectionPayload.data,
      notes: '',
    });

    onApproveAction({
      ...payload,
      inspectionId,
    });
  };

  const scheduledDate = convertPseudoDateToRealDate(schedulePayload?.date);
  const inspectorId = assignInspectorPayload?.inspectorId;

  if (!scheduledDate || !inspectorId) {
    return null;
  }

  const headerTitle = payload.isReinspection
    ? `Send ${
        action.category === 'inspect' ? 'Reinspection' : 'Make Ready'
      } Details`
    : `Send ${
        action.category === 'inspect' ? 'Inspection' : 'Make Ready'
      } Details`;

  return (
    <ModalContent
      actionCategory={action.category}
      onChangeModalOpen={onChangeModalOpen}
      headerTitle={headerTitle}
      actionComponent={
        <ConfirmButtons
          confirm={{
            label: 'Submit',
            disabled:
              action.status !== 'active' ||
              new Date(scheduledDate.toLocaleDateString()) <
                new Date(new Date().toLocaleDateString()),
            onClick: handleSubmit,
          }}
          cancel={{
            label: 'Skip Task',
            disabled: action.status !== 'active',
            onClick: handleCancelAction,
          }}
          justifyContent="flex-end"
          gap="24px"
        />
      }
    >
      <Stack direction="column" gap="8px">
        <Typography
          variant="caption"
          className="!font-thin text-stone-200 text-opacity-80"
        >
          Inspection for Unit {unitName} is scheduled for
        </Typography>

        <Stack direction="column" gap="16px">
          <Stack direction="row">
            <Stack direction="column" className="w-2/3">
              <Typography variant="captionMedium" className="text-stone-200">
                Date
              </Typography>
              <Typography
                variant="caption"
                className="text-stone-200 text-opacity-80"
              >
                {dayjs(scheduledDate).format('dddd')}
                <br />
                {dayjs(scheduledDate).format('ddd DD, YYYY')}
              </Typography>
            </Stack>

            <Stack direction="column" className="w-1/3">
              <Typography variant="captionMedium" className="text-stone-200">
                Time
              </Typography>
              <Typography
                variant="caption"
                className="text-stone-200 text-opacity-80"
              >
                {dayjs(scheduledDate).format('h:mm A')}
              </Typography>
            </Stack>
          </Stack>

          <Stack direction="row">
            <Stack direction="column">
              <Typography variant="captionMedium" className="text-stone-200">
                Assigned Inspector
              </Typography>
              <Typography
                variant="caption"
                className="text-stone-200 text-opacity-80"
              >
                {inspectorId}
              </Typography>
            </Stack>
          </Stack>
        </Stack>
      </Stack>
    </ModalContent>
  );
}
