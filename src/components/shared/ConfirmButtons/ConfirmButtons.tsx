import { Stack, Button } from '@mui/material';

type ButtonType = {
  label: string;
  onClick: () => void;
  disabled?: boolean;
};

export type ConfirmButtonsProps = {
  confirm: ButtonType;
  cancel: ButtonType;
};

export function ConfirmButtons({ confirm, cancel }: ConfirmButtonsProps) {
  const { onClick: clickConfirm } = confirm;
  const { onClick: clickCancel } = cancel;

  return (
    <Stack
      direction="row"
      alignItems="center"
      justifyContent="space-between"
      gap="16px"
    >
      <Button
        variant="contained"
        onClick={clickConfirm}
        color="secondary"
        className=" bg-[rgba(245,40,169,0.60)]"
        fullWidth
        disabled={confirm.disabled}
      >
        {confirm.label}
      </Button>
      <Button
        variant="outlined"
        onClick={clickCancel}
        color="secondary"
        className="bg-transparent"
        fullWidth
        disabled={confirm.disabled}
      >
        {cancel.label}
      </Button>
    </Stack>
  );
}
