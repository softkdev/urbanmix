import { Stack, Button } from '@mui/material';

type ButtonType = {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  hidden?: boolean;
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
      gap={gap || '24px'}
      className="h-[28px]"
    >
      {!confirm.hidden ? (
        <Button
          variant="contained"
          onClick={clickConfirm}
          color="primary"
          disabled={confirm.disabled}
          className="h-full min-w-[92px] px-16"
        >
          {confirm.label}
        </Button>
      ) : null}
      {!cancel.hidden ? (
        <Button
          variant="outlined"
          onClick={clickCancel}
          color="primary"
          disabled={cancel.disabled}
          className="h-full min-w-[92px]"
        >
          {cancel.label}
        </Button>
      ) : null}
    </Stack>
  );
}
