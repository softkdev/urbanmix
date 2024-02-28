import { InputBase } from '@mui/material';
import type { InputBaseProps } from '@mui/material';

import AppIcon from '@/components/shared/AppIcon/AppIcon';

export type SearchInputProps = InputBaseProps;

export function SearchInput({ ...rest }: SearchInputProps) {
  return (
    <InputBase
      startAdornment={<AppIcon name="search" width={17} />}
      className="border-white border-opacity-5"
      sx={{
        background: `linear-gradient(0deg, rgba(255, 255, 255, 0.02) 0%, rgba(255, 255, 255, 0.02) 100%), #0A0E15 !important`,
      }}
      {...rest}
    />
  );
}
