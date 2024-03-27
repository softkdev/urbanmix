import { useMemo } from 'react';
import { Stack, Typography } from '@mui/material';

import {
  ActionItem,
  ConditionReportItem,
  ReportPlanActionPayload,
} from '@/shared/interfaces/Project';

import { ConfirmButtons } from '@/components/shared/ConfirmButtons/ConfirmButtons';

import { ModalContent } from '../../containers/ModalContent';
import { InspectionAccordion } from '../InspectionAccordion';

export type PlanInspectionItemsModalContentProps = {
  unitName: string;
  action: ActionItem;
  payload: ReportPlanActionPayload;
  onCancelAction: (ids: string[]) => void;
  onApproveAction: (val: ReportPlanActionPayload) => void;
  onChangeModalOpen: (val: boolean) => void;
};

export function PlanInspectionItemsModalContent({
  unitName,
  action,
  payload,
  onCancelAction,
  onApproveAction,
  onChangeModalOpen,
}: PlanInspectionItemsModalContentProps) {
  const handleCancelAction = () => {
    onCancelAction(payload.relatedActionIds);
  };

  const handleApprove = () => {
    onApproveAction({
      ...payload,
    });
  };

  const conditionReportsByRoomType = useMemo(() => {
    const conditionMap: Record<string, ConditionReportItem[]> = {};

    payload.data.forEach((report) => {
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
  }, [payload]);

  const headerTitle = payload.isReinspection
    ? `Plan ${
        action.category === 'inspect' ? 'Reinspection' : 'Make Ready'
      } Items`
    : `Plan ${
        action.category === 'inspect' ? 'Inspection' : 'Make Ready'
      } Items`;

  return (
    <ModalContent
      actionCategory={action.category}
      onChangeModalOpen={onChangeModalOpen}
      headerTitle={headerTitle}
      actionComponent={
        <ConfirmButtons
          confirm={{
            label: 'Approve',
            disabled: action.status !== 'active',
            onClick: handleApprove,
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
      <Stack direction="column" gap="16px">
        <Typography
          variant="caption"
          className="!font-thin text-stone-200 text-opacity-80"
        >
          Review and approve the inspection list for Unit {unitName} below:
        </Typography>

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
              disableConditionSatistic
            />
          ))}
        </Stack>
      </Stack>
    </ModalContent>
  );
}
