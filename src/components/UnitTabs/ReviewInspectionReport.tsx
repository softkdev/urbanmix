import { useMemo } from 'react';
import { Stack, Typography, Button } from '@mui/material';
import dayjs from 'dayjs';

import {
  Inspection,
  ConditionReportItem,
  ActionItem,
  ApprovedActionPayload,
} from '@/shared/interfaces/Project';
import { convertPseudoDateToRealDate } from '@/helpers/common';
import { actionTitles } from '@/shared/constants';
import { createUnitAction } from '@/helpers/actions';

import AppIcon from '@/components/shared/AppIcon/AppIcon';
import { ConfirmButtons } from '@/components/shared/ConfirmButtons/ConfirmButtons';
import { InspectionAccordion } from '@/components/ActionModals/units/InspectionAccordion';
import { ModalContent } from '@/components/ActionModals/containers/ModalContent';
import { InspectionStatus } from '@/shared/enums';

export type ReviewInspectionReportProps = {
  unitName: string;
  inspection: Inspection & {
    action?: ActionItem;
  };
  onClose(): void;
  onSaveInspection(inspection: Inspection): void;
  onSaveAction: (actionItem: ActionItem, payload: unknown) => Promise<void>;
  onReinspectAction(): void;
};

export function ReviewInspectionReport({
  unitName,
  inspection,
  onClose,
  onSaveAction,
  onSaveInspection,
  onReinspectAction,
}: ReviewInspectionReportProps) {
  const handleApprove = () => {
    const tempInspection = { ...inspection };
    delete tempInspection.action;

    onSaveInspection({
      ...tempInspection,
      status: InspectionStatus.Approved,
      updateDate: new Date(),
    });

    if (inspection.action) {
      onSaveAction(
        {
          ...inspection.action,
          status: 'done',
        },
        undefined
      );

      const inspectionApprovedAction = createUnitAction({
        projectId: inspection.action.projectId,
        buildingId: inspection.action.buildingId,
        unitId: inspection.action.unitId,
        title: actionTitles.inspectionApproved,
        description: '',
        category: 'inspect',
      });

      const approvedPayload: ApprovedActionPayload = {
        inspectionId: inspection.id,
      };

      onSaveAction(inspectionApprovedAction, approvedPayload);

      onClose();
    }
  };

  const handleDeny = () => {
    const tempInspection = { ...inspection };
    delete tempInspection.action;

    onSaveInspection({
      ...tempInspection,
      status: InspectionStatus.Denied,
      updateDate: new Date(),
    });

    if (inspection.action) {
      onSaveAction(
        {
          ...inspection.action,
          status: 'done',
        },
        undefined
      );

      onReinspectAction();

      onClose();
    }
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

  const summittedDate = convertPseudoDateToRealDate(
    inspection.updateDate || new Date()
  );
  const inspectorId = inspection?.inspectorId;

  if (!summittedDate || !inspectorId) {
    return null;
  }

  return (
    <ModalContent
      actionCategory="inspect"
      onChangeModalOpen={onClose}
      headerTitle="Inspection Review"
      background="#ffffff0d"
      width="100%"
      height="100%"
      padding="16px"
      actionComponent={
        inspection.action && (
          <ConfirmButtons
            confirm={{
              label: 'Approve',
              onClick: handleApprove,
            }}
            cancel={{
              label: 'Deny',
              onClick: handleDeny,
            }}
            justifyContent="flex-end"
            gap="24px"
          />
        )
      }
      closeComponent={
        <Button
          variant="text"
          startIcon={
            <AppIcon name="navArrowLeft" className="h-24 w-24 text-stone-200" />
          }
          className="absolute right-16 top-16 items-center gap-0 text-stone-200/80"
          onClick={onClose}
        >
          Back
        </Button>
      }
    >
      <Typography
        variant="caption"
        className="!font-thin text-stone-200 text-opacity-80"
      >
        Review and approve the inspection list for Unit {unitName} below:
      </Typography>

      <Stack direction="row" justifyContent="space-between" className="px-4">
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
        className="h-[calc(100%-200px)] w-full overflow-y-auto"
      >
        {conditionReportsByRoomType.map(({ roomType, conditionReport }) => (
          <InspectionAccordion
            key={roomType}
            roomType={roomType}
            conditionReports={conditionReport}
          />
        ))}
      </Stack>
    </ModalContent>
  );
}
