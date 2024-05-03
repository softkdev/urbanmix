import {
  ActionItemCategory,
  ActionItemStatus,
} from '@/shared/interfaces/Project';

import { ConfirmButtons } from '@/components/shared/ConfirmButtons/ConfirmButtons';

import { ModalContent } from '../../containers/ModalContent';

export type GeneralModalContentProps = {
  category: ActionItemCategory;
  title: string;
  description: string;
  status: ActionItemStatus;
  onApprove: () => void;
  onSkip: () => void;
  onChangeModalOpen: (val: boolean) => void;
};

export function GeneralModalContent({
  category,
  title,
  description,
  status,
  onApprove,
  onSkip,
  onChangeModalOpen,
}: GeneralModalContentProps) {
  return (
    <ModalContent
      actionCategory={category}
      onChangeModalOpen={onChangeModalOpen}
      headerTitle={title}
      description={description}
      actionComponent={
        <ConfirmButtons
          confirm={{
            label: 'Approve',
            onClick: onApprove,
            disabled: status !== 'active',
          }}
          cancel={{
            label: 'Skip Task',
            onClick: onSkip,
            disabled: status !== 'active',
            confirmDialog: {
              title: 'Confirm',
              description: 'Are you sure?',
            },
          }}
        />
      }
    />
  );
}
