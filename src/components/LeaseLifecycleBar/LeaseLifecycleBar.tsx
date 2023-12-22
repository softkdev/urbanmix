import { useCallback, useState } from 'react';
import { Stack } from '@mui/material';

import { LeaseLifecycle } from '@/shared/enums';

import LeaseStatusItem from './LeaseStatusItem';

type LeaseLifecycleBarProps = {
  onChange?(value: LeaseLifecycle): void;
};

const LeaseLifecycleBar = ({ onChange }: LeaseLifecycleBarProps) => {
  const [selectedFilter, setSelectedFilter] = useState<LeaseLifecycle>();

  const handleSelectFilter = useCallback(
    (selected: LeaseLifecycle) => {
      setSelectedFilter(selected);

      if (onChange) {
        onChange(selected);
      }
    },
    [onChange]
  );

  return (
    <div className="relative z-[1000] bg-black shadow-super-dark">
      <div className="absolute top-1 -z-[1] flex h-[99%] w-26 justify-center rounded-full bg-tuna">
        <div className="-ml-1 h-full w-3 bg-kimberly-2" />
      </div>

      <Stack gap="18px">
        {...Object.values(LeaseLifecycle).map((v) => (
          <LeaseStatusItem
            key={v}
            onClick={handleSelectFilter}
            selected={selectedFilter}
            variant={v}
          />
        ))}
      </Stack>
    </div>
  );
};

export default LeaseLifecycleBar;
