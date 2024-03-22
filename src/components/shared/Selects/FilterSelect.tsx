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

export type FilterSelectProps = {
  label: string;
  multiple?: boolean;
  items: Record<string, string>;
  selected: string[];
  onSelect(filter: string[]): void;
};

export function FilterSelect({
  label,
  items,
  multiple = true,
  selected,
  onSelect,
}: FilterSelectProps) {
  const handleRenderer = (sel: string[]) => {
    if (sel.includes('any'))
      return <SelectStatus label={`${label}: `} status="any" />;
    if (sel.length === 1)
      return <SelectStatus label={`${label}: `} status={items[sel[0]]} />;
    return (
      <SelectStatus label={`${label}: `} status={` ${sel.length} selected`} />
    );
  };

  const handleChange = (event: SelectChangeEvent<typeof selected>) => {
    const {
      target: { value },
    } = event;

    if (value.constructor === Array) {
      onSelect(value.filter((item) => item !== 'any'));
    } else if (value.constructor === String) {
      onSelect([value]);
    }
  };

  return (
    <Select
      multiple={multiple}
      value={selected.length > 0 ? selected : ['any']}
      onChange={handleChange}
      renderValue={(value) => handleRenderer(value)}
      // eslint-disable-next-line react/no-unstable-nested-components
      IconComponent={(props) => <DropArrowIcon {...props} />}
      className={twMerge(
        'h-[26px] w-fit border border-white/10 bg-white bg-opacity-10 p-0 text-sm text-stone-200/50'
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
      {Object.entries(items).map(([key, value]) => (
        <MenuItem
          key={key}
          value={key}
          className="bg-transparent text-stone-200 hover:bg-white/10"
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
            checked={selected.includes(key)}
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
            primary={value}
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
