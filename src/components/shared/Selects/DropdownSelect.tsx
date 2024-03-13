import * as React from 'react';

import {
  Select,
  MenuItem,
  Checkbox,
  ListItemText,
  SelectChangeEvent,
} from '@mui/material/';

import { twMerge } from 'tailwind-merge';
import { SelectStatus } from './SelectStatus';
import { DropArrowIcon } from '../Icons/DropArrowIcon';

export type DropDownProps = {
  label: string;
  list: string[];
};

export function DropdownSelect({ label, list }: DropDownProps) {
  const [selectedItems, setSelectedItems] = React.useState<string[]>([
    `${label}: any`,
  ]);

  const handleRenderer = (sel: string[]) => {
    if (sel.length === 1)
      return <SelectStatus label={`${label}: `} status="any" />;
    if (sel.length === 2)
      return <SelectStatus label={`${label}: `} status={sel[1]} />;
    return (
      <SelectStatus
        label={`${label}: `}
        status={` ${sel.length - 1} selected`}
      />
    );
  };

  const handleChange = (event: SelectChangeEvent<typeof selectedItems>) => {
    const {
      target: { value },
    } = event;

    if (value.constructor === Array && value.length > 1) {
      const newArr = value.filter((_val, index) => index !== 0);
      setSelectedItems(newArr);
    }

    setSelectedItems(typeof value === 'string' ? value.split(',') : value);
  };

  return (
    <Select
      multiple
      value={selectedItems}
      onChange={handleChange}
      renderValue={(selected) => handleRenderer(selected)}
      // eslint-disable-next-line react/no-unstable-nested-components
      IconComponent={(props) => <DropArrowIcon {...props} />}
      className={twMerge(
        'h-[26px] w-fit border border-white/10 bg-white bg-opacity-10 p-0 text-sm text-stone-200/50',
        selectedItems.length > 1 ? 'bg-[#1a2231]' : ''
      )}
      MenuProps={{
        PaperProps: {
          className:
            'px-0 bg-gray-900 !rounded-md max-w-[250px] !w-fit border !border-white/40 mt-[8px] py-[6px]',
          sx: {
            '& .MuiList-root': {
              display: 'flex',
              flexDirection: 'column',
              padding: 0,
              width: '100%',
              minWidth: '100px',
            },
            background:
              'linear-gradient(0deg, rgba(255, 255, 255, 0.15) 0%, rgba(255, 255, 255, 0.15) 100%), #0A0E15;',
            opacity: 1,
          },
        },
        anchorOrigin: {
          vertical: 'bottom',
          horizontal: 'left',
        },
        transformOrigin: {
          vertical: 'top',
          horizontal: 'left',
        },
      }}
      sx={{
        color: '#fff',
        cursor: 'pointer',
        '& .MuiSvgIcon-root': {
          color: 'white',
        },
        '& .MuiSelect-select': {
          paddingLeft: '10px',
        },
        '& .MuiSelect-icon': {
          right: '0px !important',
        },
        '& fieldset': {
          border: 'none',
        },
      }}
    >
      {list.map((name) => (
        <MenuItem
          key={name}
          value={name}
          className="bg-transparent text-[#E6E3E3] hover:bg-white/10"
          sx={{
            paddingRight: '17px !important',
            '&.Mui-selected': {
              backgroundColor: 'transparent',
            },
            '&.Mui-selected:hover': {
              backgroundColor: 'transparent',
            },
          }}
        >
          <Checkbox
            checked={selectedItems.indexOf(name) > -1}
            defaultChecked
            sx={{
              '& .MuiSvgIcon-root[data-testid="CheckBoxOutlineBlankIcon"]': {
                color: 'transparent !important',
                background: 'white',
                padding: '4px!important',
                borderRadius: '5px',
                boxSizing: 'border-box',
                border: '4px solid #343a47',
              },
            }}
          />
          <ListItemText
            primary={name}
            className=""
            sx={{
              '& .MuiTypography-root': { fontSize: '12px' },
              '& .MuiTypography-body1': { color: '#E6E3E3' },
            }}
          />
        </MenuItem>
      ))}
    </Select>
  );
}
