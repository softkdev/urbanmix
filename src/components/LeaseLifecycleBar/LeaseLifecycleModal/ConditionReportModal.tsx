import { useMemo, useCallback, useState, useEffect } from 'react';
import { Stack } from '@mui/material';

import { InspectionStatus, LeaseLifecycle } from '@/shared/enums';
import { ConditionReportItem, Inspection } from '@/shared/interfaces/Project';
import {
  getInspectionsByUnitId,
  saveInspection,
} from '@/shared/data/data_connector';

import { useLoading } from '@/shared/context/UIContextProvider';
import { useAlert } from '@/contexts/Alert/AlertContext';

import { ConfirmButtons } from '@/components/shared/ConfirmButtons/ConfirmButtons';

import { LeaseLifecycleModalContainer } from './LeaseLifecycleModalContainer';
import { ConditionReportAccordion } from './ConditionReportAccordion';
import { ConditionReportModalHeader } from './ConditionReportModalHeader';

export type ConditionReportModalProps = {
  open: boolean;
  projectId: string;
  unitId: string;
  anchorPosition: { left: number; top: number };
  onClose(): void;
  onApprove(): void;
  onReInspect(): void;
};

export function ConditionReportModal({
  open,
  projectId,
  unitId,
  anchorPosition,
  onClose,
  onApprove,
  onReInspect,
}: ConditionReportModalProps) {
  const { createLoading } = useLoading();
  const { showAlert } = useAlert();

  const [inspection, setInspection] = useState<Inspection | null>(null);

  useEffect(() => {
    const loader = createLoading();

    loader.startLoading({ title: 'Loading Inspection...' });

    getInspectionsByUnitId(projectId, unitId).then((value) => {
      loader.stopLoading();
      if (value.length > 0) {
        setInspection(value[0]);
      } else {
        setInspection(null);
      }
    });
  }, [unitId, createLoading, projectId]);

  const handleChangeInspection = useCallback(
    async (newInspection: Inspection) => {
      if (!projectId || !unitId) {
        return;
      }

      let prevState: Inspection | null = null;

      setInspection((prev) => {
        prevState = prev;
        return newInspection;
      });

      const loader = createLoading();

      loader.startLoading({ title: 'Saving Inspection...' });

      const saveInspectionId = await saveInspection(
        projectId,
        unitId,
        newInspection
      );

      loader.stopLoading();

      if (!saveInspectionId) {
        setInspection(prevState);
        showAlert('Error at Updating Inspection', 'error');
      }
    },
    [createLoading, projectId, showAlert, unitId]
  );

  const handleApprove = useCallback(() => {
    if (!inspection) {
      return;
    }

    handleChangeInspection({
      ...inspection,
      status: InspectionStatus.Approved,
    });
    onApprove();
  }, [handleChangeInspection, inspection, onApprove]);

  const handleReInspect = useCallback(() => {
    if (!inspection) {
      return;
    }

    handleChangeInspection({
      ...inspection,
      status: InspectionStatus.RequireReinspection,
    });
    onReInspect();
  }, [handleChangeInspection, inspection, onReInspect]);

  const conditionReportsByRoomType = useMemo(() => {
    const conditionMap: Record<string, ConditionReportItem[]> = {};

    inspection?.conditionReport?.forEach((report) => {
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

  if (!inspection) {
    return null;
  }

  return (
    <LeaseLifecycleModalContainer
      state={LeaseLifecycle.INSPECT}
      open={open}
      anchorPosition={anchorPosition}
      onClose={onClose}
      headComponent={<ConditionReportModalHeader inspection={inspection} />}
      actionComponent={
        inspection.status !== InspectionStatus.Approved ? (
          <ConfirmButtons
            confirm={{
              label: 'Approve',
              onClick: handleApprove,
              disabled: inspection.status !== InspectionStatus.PendingReview,
            }}
            cancel={{
              label: 'Reinspect',
              onClick: handleReInspect,
              disabled: inspection.status !== InspectionStatus.PendingReview,
            }}
            justifyContent="flex-end"
            gap="24px"
          />
        ) : null
      }
    >
      <Stack gap="4px" className="-mx-[12px] h-[calc(100vh-335px)]">
        {conditionReportsByRoomType.map((reports) => (
          <ConditionReportAccordion
            key={reports.roomType}
            roomType={reports.roomType}
            conditionReports={reports.conditionReport || []}
          />
        ))}
      </Stack>
    </LeaseLifecycleModalContainer>
  );
}
