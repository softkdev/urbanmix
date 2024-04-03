import { useState, useEffect } from 'react';
import { twMerge } from 'tailwind-merge';
import dayjs from 'dayjs';
import { Stack, Typography } from '@mui/material';

import {
  ActionItem,
  CheckInOnProgressActionPayload,
  Inspection,
} from '@/shared/interfaces/Project';
import { convertPseudoDateToRealDate } from '@/helpers/common';
import { getInspectionById } from '@/shared/data/data_connector';

import { ConfirmButtons } from '@/components/shared/ConfirmButtons/ConfirmButtons';

import { ModalContent } from '../../containers/ModalContent';

export type CheckInOnInspectionProgressModalContentProps = {
  unitName: string;
  action: ActionItem;
  payload: CheckInOnProgressActionPayload;
  onCancelAction: (ids: string[]) => void;
  onApproveAction: (val: CheckInOnProgressActionPayload) => void;
  onChangeModalOpen: (val: boolean) => void;
};

export function CheckInOnInspectionProgressModalContent({
  unitName,
  action,
  payload,
  onCancelAction,
  onApproveAction,
  onChangeModalOpen,
}: CheckInOnInspectionProgressModalContentProps) {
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
    onCancelAction([action.id]);
  };

  const handleDone = () => {
    onApproveAction({
      ...payload,
    });
  };

  const scheduledDate = convertPseudoDateToRealDate(inspection?.scheduledDate);
  const inspectorId = inspection?.inspectorId;

  if (!scheduledDate || !inspectorId) {
    return null;
  }

  const headerTitle = payload.isReinspection
    ? `${action.category === 'inspect' ? 'Reinspection' : 'Make Ready'} Status`
    : `${action.category === 'inspect' ? 'Inspection' : 'Make Ready'} Status`;

  return (
    <ModalContent
      actionCategory={action.category}
      onChangeModalOpen={onChangeModalOpen}
      headerTitle={headerTitle}
      actionComponent={
        <ConfirmButtons
          confirm={{
            label: 'Done',
            disabled: action.status !== 'active',
            onClick: handleDone,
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
      <div
        className={twMerge(
          'mt-[-8px] flex h-[22px] w-[74px] items-center justify-center rounded bg-stone-200 bg-opacity-20',
          'text-xs font-semibold leading-[14px] tracking-tight text-stone-200'
        )}
      >
        OVERDUE
      </div>
      <Stack direction="column" gap="24px" className="mt-[-8px]">
        <Typography
          variant="caption"
          className="w-[265px] !font-thin text-stone-200 text-opacity-80"
        >
          Inspection for Unit {unitName} is <b>overdue</b>. Reach out to the
          assigned inspector for more details.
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
