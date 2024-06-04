import { useState, MouseEvent } from 'react';
import { Button, Popover, Radio } from '@mui/material/';
import UnfoldMoreOutlinedIcon from '@mui/icons-material/UnfoldMoreOutlined';

export type SelectProps = {
  label: string;
  items: { label: string; value: string }[];
  selected?: string;
  onSelect: (selected?: string) => void;
};

export function Select({ label, items, selected, onSelect }: SelectProps) {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleChange = (value: string) => {
    if (selected === value) {
      onSelect(undefined);
    } else {
      onSelect(value);
    }
  };

  const open = Boolean(anchorEl);

  const selectedItem = selected
    ? items.find((item) => item.value === selected)
    : undefined;

  return (
    <>
      <Button
        variant="text"
        onClick={handleClick}
        className="px-0 text-base font-medium leading-[18px] tracking-tight text-stone-200 !outline-none"
      >
        {selectedItem ? selectedItem.label : label}
        <UnfoldMoreOutlinedIcon className="text-[16px]" />
      </Button>
      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
        slotProps={{
          paper: {
            className:
              'bg-gray-800 border !border-zinc-800 p-16 rounded-xl flex flex-col max-h-[300px]',
          },
        }}
      >
        {items.map((item) => (
          <Button
            key={item.label}
            variant="text"
            onClick={() => handleChange(item.value)}
            className="justify-start gap-16 rounded-none !border-b border-solid !border-gray-500 py-10 text-xs font-medium text-white !outline-none"
            disableRipple
          >
            <Radio
              className="p-0"
              size="small"
              checked={selected === item.value}
              sx={{ '& .MuiSvgIcon-root': { color: 'white' } }}
            />
            {item.label}
          </Button>
        ))}
      </Popover>
    </>
  );
}
