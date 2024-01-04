import { useCallback, useState } from 'react';
import { Stack } from '@mui/material';

import { LeaseLifecycle } from '@/shared/enums';

import LeaseStatusItem from './LeaseStatusItem';

type LeaseLifecycleBarProps = {
  onChange?(value: LeaseLifecycle | undefined): void;
};

const LeaseLifecycleBar = ({ onChange }: LeaseLifecycleBarProps) => {
  const [selectedFilter, setSelectedFilter] = useState<LeaseLifecycle>();

  const handleSelectFilter = useCallback(
    (selected: LeaseLifecycle) => {
      let value: LeaseLifecycle | undefined = selected;
      if (selected === selectedFilter) {
        value = undefined;
      } else {
        value = selected;
      }

      setSelectedFilter(value);

      if (onChange) {
        onChange(value);
      }
    },
    [onChange, selectedFilter]
  );

  return (
    <div className="relative z-[1000]">
      <div className="absolute top-1 -z-[1] flex h-[99%] w-26 justify-center rounded-full bg-tuna">
        <div className="-ml-1 h-full w-3 bg-kimberly-2" />
      </div>

      <Stack gap="18px">
        {...Object.values(LeaseLifecycle).map((lifecycleItem) => (
          <LeaseStatusItem
            key={lifecycleItem}
            onClick={handleSelectFilter}
            selected={selectedFilter === lifecycleItem}
            variant={lifecycleItem}
          />
        ))}
      </Stack>
    </div>
  );
};

export default LeaseLifecycleBar;
