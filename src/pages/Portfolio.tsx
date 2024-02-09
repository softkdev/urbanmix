import { useContext, useEffect, useLayoutEffect, useState } from 'react';
import { Stack } from '@mui/material';
import { twMerge } from 'tailwind-merge';

import { useUIContext } from '@/shared/context/UIContextProvider';

import ProjectSwiper from '@/components/ProjectSwiper/ProjectSwiper';

import { AppContextProvider } from '@/shared/context/AppContextProvider';

const Portfolio = () => {
  const { inspectMode } = useContext(AppContextProvider);
  const { setLeaseLifecycle } = useUIContext();

  const [smView, setSmView] = useState(false);

  useLayoutEffect(() => {
    const resize = () => {
      if (window.innerHeight < 900) {
        setSmView(true);
      } else {
        setSmView(false);
      }
    };

    window.addEventListener('resize', resize);

    resize();
  }, []);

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
    <div
      className={twMerge(
        'flex flex-col items-start justify-center',
        'h-full min-h-[600px] w-[calc(100%-220px)] lg:w-[calc(100%-440px)]',
        'ml-[220px] border-red-500 lg:mr-[220px]',
        smView && 'justify-start'
      )}
    >
      <Stack gap="30px" className="w-full min-w-[470px]">
        <ProjectSwiper filter={inspectMode} />
      </Stack>
    </div>
  );
};

export default Portfolio;
