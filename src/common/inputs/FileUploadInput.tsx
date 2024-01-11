import { useRef, ChangeEventHandler } from 'react';
import { FormControl, FormHelperText, FormLabel } from '@mui/material';

import { FileIcon } from '@/common/icons';

export type FileUploadInputProps = {
  label: string;
  accept: string;
  onSelect: (file: File) => void;
  filename?: string;
  helperText?: string;
  error?: boolean;
};

export function FileUploadInput({
  accept,
  label,
  filename,
  onSelect,
  helperText,
}: FileUploadInputProps) {
  const fileInput = useRef<HTMLInputElement | null>(null);

  const handleClick = () => {
    fileInput?.current?.click();
  };

  const handleChange: ChangeEventHandler<HTMLInputElement> = (e) => {
    if (e.target.files) {
      onSelect(e.target.files[0]);
    }
  };

  return (
    <FormControl className="flex w-full flex-col gap-8">
      <FormLabel className="font-semibold leading-5 text-[#D4D5D9]">
        {label}
      </FormLabel>
      <input
        ref={fileInput}
        hidden
        type="file"
        accept={accept}
        onChange={handleChange}
      />
      <div
        role="button"
        tabIndex={0}
        onClick={handleClick}
        onKeyDown={() => {}}
        className="flex flex-row items-center justify-start gap-8 overflow-hidden text-ellipsis rounded bg-white p-2.5 font-normal leading-6 text-[#7E84A8]"
      >
        <FileIcon className="text-[18px] text-[#7E84A8]" />
        {filename || ' '}
      </div>
      {helperText ? (
        <FormHelperText className="-mt-6 ml-0 text-[10px] text-red-600">
          {helperText}
        </FormHelperText>
      ) : null}
    </FormControl>
  );
}
