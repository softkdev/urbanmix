import { Stack, Button } from '@mui/material';

type ButtonType = {
  label: string;
  onClick: () => void;
  disabled?: boolean;
};

export type ConfirmButtonsProps = {
  confirm: ButtonType;
  cancel: ButtonType;
  gap?: string;
  justifyContent?: string;
  alignItems?: string;
};

export function ConfirmButtons({
  confirm,
  cancel,
  gap,
  justifyContent,
  alignItems,
}: ConfirmButtonsProps) {
  const { onClick: clickConfirm } = confirm;
  const { onClick: clickCancel } = cancel;

  return (
    <Stack
      direction="row"
      alignItems={alignItems || 'center'}
      justifyContent={justifyContent || 'space-between'}
      gap={gap || '16px'}
    >
      <Button
        variant="contained"
        onClick={clickConfirm}
        color="primary"
        disabled={confirm.disabled}
      >
        {confirm.label}
      </Button>
      <Button
        variant="outlined"
        onClick={clickCancel}
        color="primary"
        disabled={cancel.disabled}
      >
        {cancel.label}
      </Button>
    </Stack>
  );
}
