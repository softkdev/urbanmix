import {
  ActionItemCategory,
  ActionItemStatus,
} from '@/shared/interfaces/Project';

import { ConfirmButtons } from '@/components/shared/ConfirmButtons/ConfirmButtons';

import { ModalContent } from '../../containers/ModalContent';

export type LeaseGeneralModalContentProps = {
  category: ActionItemCategory;
  title: string;
  status: ActionItemStatus;
  onApprove: () => void;
  onSkip: () => void;
  onChangeModalOpen: (val: boolean) => void;
};

export function LeaseGeneralModalContent({
  category,
  title,
  status,
  onApprove,
  onSkip,
  onChangeModalOpen,
}: LeaseGeneralModalContentProps) {
  return (
    <ModalContent
      actionCategory={category}
      onChangeModalOpen={onChangeModalOpen}
      headerTitle={title}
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
