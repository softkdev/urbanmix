import { useState } from 'react';
import { Autocomplete, TextField, Stack } from '@mui/material';
import ProjectSwiper from '@/components/ProjectSwiper/ProjectSwiper';
import { LeaseLifecycle } from '@/shared/enums';

const filterOptions = [
  { label: 'Notice', value: LeaseLifecycle.NOTICE },
  { label: 'Inspect', value: LeaseLifecycle.INSPECT },
  { label: 'Turnover', value: LeaseLifecycle.TURNOVER },
  { label: 'Lease', value: LeaseLifecycle.LEASE },
  { label: 'Done', value: LeaseLifecycle.DONE },
];

const Portfolio = () => {
  const [value, setValue] = useState<{
    label: string;
    value: LeaseLifecycle;
  } | null>(null);

  return (
    <div className="-mt-[80px] flex h-full w-full flex-col items-center justify-center border-red-500">
      <Stack gap="30px" className="w-[70%]">
        <Autocomplete
          value={value}
          onChange={(_e, newValue) => {
            setValue(newValue);
          }}
          disablePortal
          options={filterOptions}
          sx={{ width: 300 }}
          renderInput={(params) => (
            <TextField {...params} placeholder="Select filter" />
          )}
          getOptionLabel={(option) => option.label}
          slotProps={{
            paper: {
              className: 'bg-transparent',
            },
            popper: {
              className: 'bg-transparent',
            },
          }}
        />
        <ProjectSwiper filter={value?.value || undefined} />
      </Stack>
    </div>
  );
};

export default Portfolio;
