import { Stack, Typography } from '@mui/material';
import AnimationLogo from '@/components/AnimationLogo/AnimationLogo';

export type LoaderProps = {
  message?: string;
};

export function Loader({ message }: LoaderProps) {
  return (
    <Stack direction="column" alignItems="center" gap={1}>
      <Typography
        variant="h4"
        className="mb-[96px] text-[25px] font-semibold text-white"
      >
        {message}
      </Typography>
      <AnimationLogo />
    </Stack>
  );
}
