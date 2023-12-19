import { useState } from 'react';
import { Autocomplete, TextField } from '@mui/material';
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
    <div className="flex h-full w-full flex-col items-center justify-center border-red-500">
      <Autocomplete
        value={value}
        onChange={(_e, newValue) => {
          setValue(newValue);
        }}
        disablePortal
        options={filterOptions}
        sx={{ width: 300 }}
        renderInput={(params) => <TextField {...params} />}
        getOptionLabel={(option) => option.label}
      />
      <div className="w-[80%]">
        <ProjectSwiper filter={value?.value || undefined} />
      </div>
    </div>
  );
};

export default Portfolio;
