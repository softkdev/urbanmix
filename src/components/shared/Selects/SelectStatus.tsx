import { Stack, Typography } from '@mui/material';

export type SelectStatusProps = {
  label: string;
  status: string;
};

export function SelectStatus({ label, status }: SelectStatusProps) {
  return (
    <Stack direction="row" gap="4px">
      <Typography variant="caption" className="text-gray-400">
        {label}
      </Typography>
      <Typography variant="caption" className="text-white">
        {status}
      </Typography>
    </Stack>
  );
}
