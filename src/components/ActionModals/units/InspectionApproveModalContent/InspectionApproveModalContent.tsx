import { Stack, Button, Typography } from '@mui/material';

import { ActionItem, ApprovedActionPayload } from '@/shared/interfaces/Project';

import { ConfirmButtons } from '@/components/shared/ConfirmButtons/ConfirmButtons';

import { ModalContent } from '../../containers/ModalContent';

export type InspectionApproveModalContentProps = {
  unitName: string;
  action: ActionItem;
  payload: ApprovedActionPayload;
  onCancelAction: (ids: string[]) => void;
  onApproveAction: (val: ApprovedActionPayload) => void;
  onStartLeaseAction: () => void;
  onChangeModalOpen: (val: boolean) => void;
};

export function InspectionApproveModalContent({
  unitName,
  action,
  payload,
  onCancelAction,
  onApproveAction,
  onStartLeaseAction,
  onChangeModalOpen,
}: InspectionApproveModalContentProps) {
  const handleCancelAction = () => {
    onCancelAction([action.id]);
  };

  const handleApprove = () => {
    onApproveAction({
      ...payload,
    });
  };

  const headerTitle = `${
    action.category === 'inspect' ? 'Inspection' : 'Make Ready'
  } Approved`;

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
              label:
                action.category === 'inspect'
                  ? 'Start Make Ready'
                  : 'Start Lease',
              onClick: handleApprove,
            }}
            cancel={{
              label:
                action.category === 'inspect' ? 'Start Lease' : 'Skip Task',
              onClick:
                action.category === 'inspect'
                  ? onStartLeaseAction
                  : handleCancelAction,
            }}
            justifyContent="flex-end"
            gap="24px"
          />
          {action.category === 'inspect' ? (
            <Button
              variant="text"
              onClick={handleCancelAction}
              color="primary"
              disabled={action.status !== 'active'}
              className="h-full min-w-[92px] px-16"
            >
              Skip Task
            </Button>
          ) : null}
        </Stack>
      }
    >
      <Stack direction="column" gap="24px">
        <Typography
          variant="caption"
          className="w-[265px] !font-thin text-stone-200 text-opacity-80"
        >
          Inspection for Unit {unitName} is approved.
          <br />
          How would you like to proceed?
        </Typography>
      </Stack>
    </ModalContent>
  );
}
