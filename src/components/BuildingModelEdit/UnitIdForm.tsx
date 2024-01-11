import { useState, ChangeEvent } from 'react';
import { Stack, TextField, Button } from '@mui/material';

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
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        gap="16px"
      >
        <Button
          variant="contained"
          onClick={handleSave}
          color="secondary"
          className="min-w-[200px] rounded bg-[rgba(245,40,169,0.60)] px-5 py-3  text-base font-semibold leading-5 tracking-[.4px]"
          fullWidth
          disabled={value === unitId}
        >
          Save
        </Button>
        <Button
          variant="outlined"
          onClick={onCancel}
          color="secondary"
          className="min-w-[200px] rounded px-5 py-3  text-base font-semibold leading-5 tracking-[.4px]"
          fullWidth
        >
          Cancel
        </Button>
      </Stack>
    </Stack>
  );
}
