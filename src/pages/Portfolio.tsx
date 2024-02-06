import { useContext, useEffect } from 'react';
import { Stack } from '@mui/material';

import { useUIContext } from '@/shared/context/UIContextProvider';

import ProjectSwiper from '@/components/ProjectSwiper/ProjectSwiper';

import { AppContextProvider } from '@/shared/context/AppContextProvider';

const Portfolio = () => {
  const { inspectMode } = useContext(AppContextProvider);
  const { setLeaseLifecycle } = useUIContext();

  useEffect(() => {
    setLeaseLifecycle({
      mode: 'none',
    });

    return () => {
      setLeaseLifecycle({
        mode: 'standard',
      });
    };
  }, [setLeaseLifecycle]);

  return (
    <div className="mx-[300px] flex h-full min-h-[700px] w-[calc(100%-600px)] flex-col items-start justify-center overflow-y-auto overflow-x-hidden border-red-500">
      <Stack gap="30px" className="mx-auto w-full min-w-[370px]">
        <ProjectSwiper filter={inspectMode} />
      </Stack>
    </div>
  );
};

export default Portfolio;
