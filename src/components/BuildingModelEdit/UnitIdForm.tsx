import { useState, ChangeEvent } from 'react';
import { Stack, TextField } from '@mui/material';
import { ConfirmButttons } from './ConfirmButtons';

type UnitIdFormProps = {
  unitId: string;
  onSave(unitId: string): void;
  onCancel(): void;
};

export function UnitIdForm({ unitId, onSave, onCancel }: UnitIdFormProps) {
  const [value, setValue] = useState(unitId);

  const handleSave = () => {
    onSave(value);
  };

  return (
    <Stack gap="16px">
      <TextField
        value={value}
        onChange={(event: ChangeEvent<HTMLInputElement>) => {
          setValue(event.target.value);
        }}
        sx={{ background: 'black', '& input': { background: 'black' } }}
      />
      <ConfirmButttons
        confirm={{
          label: 'Save',
          onClick: handleSave,
          disabled: value === unitId,
        }}
        cancel={{
          label: 'Cancel',
          onClick: onCancel,
        }}
      />
    </Stack>
  );
}
