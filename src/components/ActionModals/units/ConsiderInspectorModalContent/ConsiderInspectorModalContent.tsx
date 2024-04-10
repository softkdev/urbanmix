import { Typography } from '@mui/material';

import { ActionItem } from '@/shared/interfaces/Project';

import { ConfirmButtons } from '@/components/shared/ConfirmButtons/ConfirmButtons';

import { ModalContent } from '../../containers/ModalContent';

export type ConsiderInspectorModalContentProps = {
  unitName: string;
  readonly?: boolean;
  action: ActionItem;
  onIgnoreActions: (ids: string[]) => void;
  onApproveAction: () => void;
  onChangeModalOpen: (val: boolean) => void;
};

export function ConsiderInspectorModalContent({
  unitName,
  readonly,
  action,
  onIgnoreActions,
  onApproveAction,
  onChangeModalOpen,
}: ConsiderInspectorModalContentProps) {
  const handleSkip = () => {
    onIgnoreActions([action.id]);
    onChangeModalOpen(false);
  };

  return (
    <ModalContent
      actionCategory={action.category}
      onChangeModalOpen={onChangeModalOpen}
      headerTitle="Consider a new inspection"
      actionComponent={
        <ConfirmButtons
          confirm={{
            label: 'Start Inspection',
            disabled: action.status !== 'active' || readonly,
            onClick: onApproveAction,
          }}
          cancel={{
            label: 'Skip Task',
            disabled: action.status !== 'active' || readonly,
            onClick: handleSkip,
            confirmDialog: {
              title: 'Confirm',
              description: 'Are you sure?',
            },
          }}
        />
      }
    >
      <Typography
        variant="caption"
        className="!font-thin text-stone-200 text-opacity-80"
      >
        Consider a new inspection for Unit {unitName}
      </Typography>
    </ModalContent>
  );
}
