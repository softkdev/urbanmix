import { useRef, ChangeEventHandler } from 'react';
import { Button, FormControl, FormHelperText } from '@mui/material';

import { Picture } from '@/common/icons';

export type FileUploadButtonProps = {
  accept: string;
  onSelect: (file: File) => void;
  filename?: string;
  helperText?: string;
};

export function FileUploadButton({
  accept,
  filename,
  onSelect,
  helperText,
}: FileUploadButtonProps) {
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
    <FormControl className="flex w-full flex-col gap-2">
      <input
        ref={fileInput}
        hidden
        type="file"
        accept={accept}
        onChange={handleChange}
      />
      <Button
        variant={filename ? 'outlined' : 'contained'}
        onClick={handleClick}
        color="secondary"
        className="rounded bg-[#F528A9] px-5 py-3 text-base  font-semibold leading-5 tracking-[.4px] text-white"
      >
        <input
          ref={fileInput}
          hidden
          type="file"
          accept={accept}
          onChange={handleChange}
        />
        <Picture />
      </Button>
      {helperText ? (
        <FormHelperText className="text-[10px] text-red-600">
          {helperText}
        </FormHelperText>
      ) : null}
    </FormControl>
  );
}
