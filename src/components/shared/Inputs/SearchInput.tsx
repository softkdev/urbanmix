import { InputBase } from '@mui/material';
import type { InputBaseProps } from '@mui/material';

import AppIcon from '@/components/shared/AppIcon/AppIcon';

export type SearchInputProps = InputBaseProps;

export function SearchInput({ ...rest }: SearchInputProps) {
  return (
    <InputBase
      startAdornment={<AppIcon name="search" width={17} />}
      className="flex items-center gap-16 rounded-lg border-white border-opacity-5"
      sx={{
        background: `linear-gradient(0deg, rgba(255, 255, 255, 0.02) 0%, rgba(255, 255, 255, 0.02) 100%), #0A0E15 !important`,
        lineHeight: '36px',
        height: '36px',
        padding: '12px',
        '& input, & input::placeholder': {
          fontSize: '14px',
          color: 'white',
          opacity: 0.2,
          fontWeight: 400,
        },
        '& input': {
          opacity: 0.6,
        },
      }}
      {...rest}
    />
  );
}
