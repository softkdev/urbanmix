import { Stack, Button, Typography } from '@mui/material';

import { ActionItem } from '@/shared/interfaces/Project';

import { useUIContext } from '@/shared/context/UIContextProvider';

import { ConfirmButtons } from '@/components/shared/ConfirmButtons/ConfirmButtons';

import { ModalContent } from '../../containers/ModalContent';

export type InspectionApproveModalContentProps = {
  readonly?: boolean;
  unitName: string;
  action: ActionItem;
  onIgnoreActions: (ids: string[]) => void;
  onStartMakeReady: () => void;
  onStartLeaseAction: () => void;
  onChangeModalOpen: (val: boolean) => void;
};

export function InspectionApproveModalContent({
  readonly,
  unitName,
  action,
  onIgnoreActions,
  onStartMakeReady,
  onStartLeaseAction,
  onChangeModalOpen,
}: InspectionApproveModalContentProps) {
  const { openConfirm } = useUIContext();

  const handleSkip = () => {
    openConfirm({
      title: 'Confirm',
      description: 'Are you sure?',
      onAction: (value: boolean) => {
        if (value) {
          onIgnoreActions([action.id]);
        }
      },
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
              onClick:
                action.category === 'inspect'
                  ? onStartMakeReady
                  : onStartLeaseAction,
              disabled: readonly,
            }}
            cancel={{
              label:
                action.category === 'inspect' ? 'Start Lease' : 'Skip Task',
              onClick:
                action.category === 'inspect' ? onStartLeaseAction : handleSkip,
              disabled: readonly,
            }}
            justifyContent="flex-end"
            gap="24px"
          />
          {action.category === 'inspect' ? (
            <Button
              variant="text"
              onClick={handleSkip}
              color="primary"
              disabled={action.status !== 'active' || readonly}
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
