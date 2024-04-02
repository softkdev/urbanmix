import { useState, useEffect, useMemo } from 'react';
import { Stack, Typography, Button } from '@mui/material';
import dayjs from 'dayjs';

import {
  ActionItem,
  Inspection,
  ConditionReportItem,
  ReviewActionPayload,
} from '@/shared/interfaces/Project';
import { InspectionStatus } from '@/shared/enums';
import { getInspectionById } from '@/shared/data/data_connector';
import { convertPseudoDateToRealDate } from '@/helpers/common';

import { ConfirmButtons } from '@/components/shared/ConfirmButtons/ConfirmButtons';

import { ModalContent } from '../../containers/ModalContent';
import { InspectionAccordion } from '../InspectionAccordion';

export type ReviewInspectionReportModalContentProps = {
  unitName: string;
  action: ActionItem;
  payload: ReviewActionPayload;
  onCancelAction: (ids: string[]) => void;
  onApproveAction: (val: ReviewActionPayload) => void;
  onReinspectAction: () => void;
  onChangeModalOpen: (val: boolean) => void;
  onSaveInspection: (inspection: Inspection) => void;
};

export function ReviewInspectionReportModalContent({
  unitName,
  action,
  payload,
  onCancelAction,
  onApproveAction,
  onReinspectAction,
  onSaveInspection,
  onChangeModalOpen,
}: ReviewInspectionReportModalContentProps) {
  const [inspection, setInspection] = useState<Inspection | null>(null);

  useEffect(() => {
    getInspectionById(
      action.projectId,
      action.unitId,
      payload.inspectionId
    ).then((value) => {
      if (value) {
        setInspection(value);
      }
    });
  }, [action.projectId, action.unitId, payload.inspectionId]);

  const handleCancelAction = () => {
    if (!inspection) {
      return;
    }

    onSaveInspection({
      ...inspection,
      status: InspectionStatus.Denied,
      updateDate: new Date(),
    });

    onCancelAction([action.id]);
  };

  const handleApprove = () => {
    if (!inspection) {
      return;
    }

    onSaveInspection({
      ...inspection,
      status: InspectionStatus.Approved,
      updateDate: new Date(),
    });

    onApproveAction({
      ...payload,
    });
  };

  const handleReinspect = () => {
    if (!inspection) {
      return;
    }

    onSaveInspection({
      ...inspection,
      status: InspectionStatus.Denied,
      updateDate: new Date(),
    });

    onReinspectAction();
  };

  const conditionReportsByRoomType = useMemo(() => {
    const conditionMap: Record<string, ConditionReportItem[]> = {};

    if (!inspection) {
      return [];
    }

    inspection.conditionReport.forEach((report) => {
      const arr = conditionMap[report.roomType];

      if (arr) {
        arr.push(report);
      } else {
        conditionMap[report.roomType] = [report];
      }
    });

    return Object.keys(conditionMap)
      .sort()
      .map((key) => ({
        roomType: key,
        conditionReport: conditionMap[key],
      }));
  }, [inspection]);

  const summittedDate = convertPseudoDateToRealDate(action.createDate);
  const inspectorId = inspection?.inspectorId;

  if (!summittedDate || !inspectorId) {
    return null;
  }

  const headerTitle = payload.isReinspection
    ? `${action.category === 'inspect' ? 'Reinspection' : 'Make Ready'} Review`
    : `${action.category === 'inspect' ? 'Inspection' : 'Make Ready'} Review`;

  return (
    <ModalContent
      actionCategory={action.category}
      onChangeModalOpen={onChangeModalOpen}
      headerTitle={headerTitle}
      actionComponent={
        <Stack
          direction="row"
          gap="24px"
          alignItems="center"
          className="h-[28px]"
        >
          <ConfirmButtons
            confirm={{
              label: 'Approve',
              onClick: handleApprove,
            }}
            cancel={{
              label: action.category === 'inspect' ? 'Reinspect' : 'Reject',
              onClick: handleReinspect,
            }}
            justifyContent="flex-end"
            gap="24px"
          />

          <Button
            variant="text"
            onClick={handleCancelAction}
            color="primary"
            disabled={action.status !== 'active'}
            className="h-full min-w-0 !px-0 underline"
          >
            Skip Task
          </Button>
        </Stack>
      }
    >
      <Stack direction="column" gap="16px">
        <Typography
          variant="caption"
          className="!font-thin text-stone-200 text-opacity-80"
        >
          Review and approve the inspection list for Unit {unitName} below:
        </Typography>

        <Stack direction="column" gap="24px">
          <Stack
            direction="row"
            justifyContent="space-between"
            className="px-4"
          >
            <Stack direction="column" className="w-1/2">
              <Typography variant="captionMedium" className="text-stone-200">
                Submitted
              </Typography>
              <Typography
                variant="caption"
                className="font-thin text-stone-200 text-opacity-80"
              >
                {dayjs(summittedDate).format('dddd, MMM DD, YYYY at h:mm A')}
              </Typography>
            </Stack>

            <Stack direction="column" className="w-1/2">
              <Typography variant="captionMedium" className="text-stone-200">
                Assigned Inspector
              </Typography>
              <Typography
                variant="caption"
                className="font-thin text-stone-200 text-opacity-80"
              >
                {inspectorId}
              </Typography>
            </Stack>
          </Stack>

          <Stack
            direction="column"
            gap="4px"
            className="h-[395px] max-h-[400px] overflow-y-auto"
          >
            {conditionReportsByRoomType.map(({ roomType, conditionReport }) => (
              <InspectionAccordion
                key={roomType}
                roomType={roomType}
                conditionReports={conditionReport}
              />
            ))}
          </Stack>
        </Stack>
      </Stack>
    </ModalContent>
  );
}
