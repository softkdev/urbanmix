import { useState, useEffect, useCallback } from 'react';
import { Stack } from '@mui/material';

import ProjectSwiper from '@/components/ProjectSwiper/ProjectSwiper';
import LeaseLifecycleBar from '@/components/LeaseLifecycleBar/LeaseLifecycleBar';

import { LeaseLifecycle } from '@/shared/enums';

import { useUIContext } from '@/shared/context/UIContextProvider';

const Portfolio = () => {
  const [selectedFilter, setSelectFilter] = useState<LeaseLifecycle>();

  const { setLeaseLifecycleComponent } = useUIContext();

  const handleChangeFilter = useCallback((selected: LeaseLifecycle) => {
    setSelectFilter(selected);
  }, []);

  useEffect(() => {
    setLeaseLifecycleComponent(
      <LeaseLifecycleBar onChange={handleChangeFilter} />
    );

    return () => {
      setLeaseLifecycleComponent(undefined);
    };
  }, [handleChangeFilter, selectedFilter, setLeaseLifecycleComponent]);

  return (
    <div className="-mt-[80px] flex h-full w-full flex-col items-center justify-center border-red-500">
      <Stack gap="30px" className="w-[70%]">
        <ProjectSwiper filter={selectedFilter} />
      </Stack>
    </div>
  );
};

export default Portfolio;
