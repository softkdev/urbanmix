import { useState, SyntheticEvent } from 'react';

import { Stack, Typography } from '@mui/material';

import {
  ActionItemCategory,
  ActionItemStatus,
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
  category: ActionItemCategory;
  readonly?: boolean;
  isReinspection?: boolean;
  inspectorId: string | null;
  status: ActionItemStatus;
  onAssign: (inspectorId: string) => void;
  onSkip: () => void;
  onChangeModalOpen: (val: boolean) => void;
};

export function AssignInspectorModalContent({
  category,
  readonly,
  isReinspection,
  inspectorId,
  status,
  onAssign,
  onSkip,
  onChangeModalOpen,
}: AssignInspectorModalContentProps) {
  const [inputValue, setInputValue] = useState('');
  const [inspector, setInspector] = useState<string | null>(inspectorId);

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
    if (inspector) {
      onAssign(inspector);
    }
  };

  const headerTitle = isReinspection
    ? `Assign ${category === 'inspect' ? 'Inspector' : 'a Team'} ${
        category === 'inspect' ? 'for Reinspection' : 'for Make Ready'
      }`
    : `Assign ${
        category === 'inspect' ? 'Inspector' : 'a Team for Make Ready'
      }`;

  return (
    <ModalContent
      actionCategory={category}
      onChangeModalOpen={onChangeModalOpen}
      headerTitle={headerTitle}
      actionComponent={
        <ConfirmButtons
          confirm={{
            label: 'Assign',
            disabled: status !== 'active' || inspector === null || readonly,
            onClick: handleAssign,
          }}
          cancel={{
            label: 'Skip Task',
            disabled: status !== 'active' || readonly,
            onClick: onSkip,
            hidden: true,
            confirmDialog: {
              title: 'Confirm',
              description: 'Are you sure?',
            },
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
