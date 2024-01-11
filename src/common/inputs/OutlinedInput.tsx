import { InputHTMLAttributes, ChangeEventHandler } from 'react';
import { InputBase, FormHelperText, FormLabel } from '@mui/material';

export type OutlinedInputProps<T> = {
  inputProps: InputHTMLAttributes<HTMLInputElement>;
  label?: string;
  placeholder: string;
  value?: T;
  onChange(value: T): void;
  helperText?: string;
  error?: boolean;
};

export function OutlinedInput<T>({
  inputProps,
  label,
  value,
  placeholder,
  onChange,
  helperText,
}: OutlinedInputProps<T>) {
  const handleChange: ChangeEventHandler<HTMLInputElement> = (e) => {
    onChange(e.target.value as T);
  };

  return (
    <div className="flex w-full flex-col gap-8">
      {label ? (
        <FormLabel className="font-semibold leading-5 text-[#D4D5D9]">
          {label}
        </FormLabel>
      ) : null}
      <InputBase
        type={inputProps.type}
        value={value || ''}
        onChange={handleChange}
        inputProps={{
          ...inputProps,
          className: 'p-0',
        }}
        placeholder={placeholder}
        className={`w-full overflow-hidden text-ellipsis rounded bg-white p-8 font-normal leading-6 ${
          helperText && helperText.length > 0
            ? 'text-red-600'
            : 'text-[#7E84A8]'
        } `}
      />
      {helperText ? (
        <FormHelperText className="-mt-6 text-[10px] text-red-600">
          {helperText}
        </FormHelperText>
      ) : null}
    </div>
  );
}
OutlinedInput.defaultProps = {
  error: false,
};
