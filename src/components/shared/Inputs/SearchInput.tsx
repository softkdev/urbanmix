import type { InputBaseProps } from '@mui/material';

import AppIcon from '@/components/shared/AppIcon/AppIcon';

import { Input } from './Input';

export type SearchInputProps = InputBaseProps;

export function SearchInput({ className, ...rest }: SearchInputProps) {
  return (
    <Input
      startAdornment={
        <AppIcon
          name="search"
          width={16}
          className="text-white text-opacity-40"
        />
      }
      {...rest}
    />
  );
}
