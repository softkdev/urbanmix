import { useMemo } from 'react';
import { Stack } from '@mui/material';

import { LeaseLifecycle } from '@/shared/enums';
import { ConditionReportItem, Inspection } from '@/shared/interfaces/Project';

import { ConfirmButtons } from '@/components/shared/ConfirmButtons/ConfirmButtons';

import { LeaseLifecycleModalContainer } from './LeaseLifecycleModalContainer';
import { ConditionReportAccordion } from './ConditionReportAccordion';
import { ConditionReportModalHeader } from './ConditionReportModalHeader';

export type ConditionReportModalProps = {
  open: boolean;
  anchorPosition: { left: number; top: number };
  inspection: Inspection;
  onClose(): void;
  onApprove(): void;
  onReInspect(): void;
};

export function ConditionReportModal({
  open,
  anchorPosition,
  inspection,
  onClose,
  onApprove,
  onReInspect,
}: ConditionReportModalProps) {
  const conditionReportsByRoomType = useMemo(() => {
    const conditionMap: Record<string, ConditionReportItem[]> = {};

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

  return (
    <LeaseLifecycleModalContainer
      state={LeaseLifecycle.INSPECT}
      open={open}
      anchorPosition={anchorPosition}
      onClose={onClose}
      headComponent={<ConditionReportModalHeader inspection={inspection} />}
    >
      <Stack gap="24px" className="h-[calc(100vh-335px)]">
        <Stack gap="4px" className="-mx-[12px]">
          {conditionReportsByRoomType.map((reports) => (
            <ConditionReportAccordion
              key={reports.roomType}
              roomType={reports.roomType}
              conditionReports={reports.conditionReport}
            />
          ))}
        </Stack>

        <ConfirmButtons
          confirm={{
            label: 'Approve',
            onClick: onApprove,
          }}
          cancel={{
            label: 'Reinspect',
            onClick: onReInspect,
          }}
          justifyContent="flex-end"
          gap="24px"
        />

        <br />
      </Stack>
    </LeaseLifecycleModalContainer>
  );
}
