import { ActionItem } from '@/shared/interfaces/Project';

import { GeneralModalContent } from './GeneralModalContent/GeneralModalContent';

export type UnitGeneralModalContentProps = {
  actionItem: ActionItem;
  onChangeModalOpen: (val: boolean) => void;
  onIgnoreActions: (ids: string[]) => void;
  onApproveAction: (payload?: unknown) => Promise<void>;
};

export function UnitGeneralModalContent({
  actionItem,
  onChangeModalOpen,
  onIgnoreActions,
  onApproveAction,
}: UnitGeneralModalContentProps) {
  const handleSkip = () => {
    onIgnoreActions([actionItem.id]);

    onChangeModalOpen(false);
  };

  const handleApprove = () => {
    onApproveAction();
    onChangeModalOpen(false);
  };

  if (actionItem.category !== 'general') {
    return null;
  }

  return (
    <GeneralModalContent
      category={actionItem.category}
      title={actionItem.title}
      description={actionItem.description}
      status={actionItem.status}
      onSkip={handleSkip}
      onApprove={handleApprove}
      onChangeModalOpen={onChangeModalOpen}
    />
  );
}
