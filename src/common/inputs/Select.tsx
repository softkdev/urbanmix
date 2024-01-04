import { InputHTMLAttributes } from 'react';
import {
  Select as MuiSelect,
  InputBase,
  FormHelperText,
  FormLabel,
  MenuItem,
  SelectChangeEvent,
} from '@mui/material';

export type SelectProps = {
  inputProps: InputHTMLAttributes<HTMLInputElement>;
  label: string;
  placeholder: string;
  value?: string;
  options: {
    value: string;
    label: string;
  }[];
  onChange(value?: string): void;
  helperText?: string;
  error?: boolean;
};

export function Select({
  inputProps,
  label,
  value,
  options,
  placeholder,
  onChange,
  helperText,
}: SelectProps) {
  const handleChange = (e: SelectChangeEvent<string>) => {
    onChange(e.target.value);
  };

  return (
    <div className="flex w-full flex-col gap-8">
      <FormLabel className=" font-semibold leading-5 text-[#D4D5D9]">
        {label}
      </FormLabel>
      <MuiSelect
        value={value || ''}
        onChange={handleChange}
        input={
          <InputBase
            type={inputProps.type}
            inputProps={{
              ...inputProps,
              className: `p-0`,
            }}
            sx={{
              input: {
                opacity: value ? 0 : 0.5,
                left: '10px',
                top: '0px',
              },
            }}
            className={`${
              helperText && helperText.length > 0
                ? 'text-red-600'
                : 'text-[#7E84A8]'
            } overflow-hidden text-ellipsis rounded bg-white p-8 font-normal leading-6`}
            placeholder={placeholder}
          />
        }
      >
        {options.map((option) => (
          <MenuItem key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </MuiSelect>
      {helperText ? (
        <FormHelperText className="-mt-6 text-[10px] text-red-600">
          {helperText}
        </FormHelperText>
      ) : null}
    </div>
  );
}
