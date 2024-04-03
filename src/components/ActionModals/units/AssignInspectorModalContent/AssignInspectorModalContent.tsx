import { useState, SyntheticEvent } from 'react';

import { Stack, Typography } from '@mui/material';

import {
  ActionItem,
  AssignInspectorPayload,
} from '@/shared/interfaces/Project';

import { Autocomplete } from '@/components/shared/Autocomplete/Autocomplete';
import { ConfirmButtons } from '@/components/shared/ConfirmButtons/ConfirmButtons';

import { ModalContent } from '../../containers/ModalContent';

const mockInspectors = [
  'Mark Newman',
  'Michell Stern',
  'Mike Gibbons',
  'Molly Carrol',
];

export type AssignInspectorModalContentProps = {
  action: ActionItem;
  payload: AssignInspectorPayload;
  onCancelAction: (ids: string[]) => void;
  onApproveAction: (val: AssignInspectorPayload) => void;
  onChangeModalOpen: (val: boolean) => void;
};

export function AssignInspectorModalContent({
  action,
  payload,
  onCancelAction,
  onApproveAction,
  onChangeModalOpen,
}: AssignInspectorModalContentProps) {
  const [inputValue, setInputValue] = useState('');
  const [inspector, setInspector] = useState<string | null>(
    payload.inspectorId
  );

  const handleChangeInspector = (
    _event: SyntheticEvent<Element, Event>,
    value: string | null
  ) => {
    setInspector(value);
  };

  const handleChangeFilter = (
    _event: SyntheticEvent<Element, Event>,
    newInputValue: string
  ) => {
    setInputValue(newInputValue);
  };

  const handleAssign = () => {
    if (!inspector) {
      return;
    }

    onApproveAction({
      ...payload,
      inspectorId: inspector,
    });
  };

  const handleCancelAction = () => {
    onCancelAction(payload.relatedActionIds);
  };

  const headerTitle = payload.isReinspection
    ? `Assign ${action.category === 'inspect' ? 'Inspector' : 'a Team'} ${
        action.category === 'inspect' ? 'for Reinspection' : 'for Make Ready'
      }`
    : `Assign ${
        action.category === 'inspect' ? 'Inspector' : 'a Team for Make Ready'
      }`;

  return (
    <ModalContent
      actionCategory={action.category}
      onChangeModalOpen={onChangeModalOpen}
      headerTitle={headerTitle}
      actionComponent={
        <ConfirmButtons
          confirm={{
            label: 'Assign',
            disabled: action.status !== 'active' || inspector === null,
            onClick: handleAssign,
          }}
          cancel={{
            label: 'Skip Task',
            disabled: action.status !== 'active',
            onClick: handleCancelAction,
          }}
        />
      }
    >
      <Stack direction="column" gap="12px">
        <Typography
          variant="caption"
          className="!font-thin text-stone-200 text-opacity-80"
        >
          Type or choose from the list below:
        </Typography>

        <Autocomplete
          value={inspector}
          onChange={handleChangeInspector}
          inputValue={inputValue}
          onInputChange={handleChangeFilter}
          options={mockInspectors}
          fullWidth
          className="w-[263px]"
        />
      </Stack>
    </ModalContent>
  );
}
