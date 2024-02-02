import { useContext } from 'react';
import { Stack } from '@mui/material';

import ProjectSwiper from '@/components/ProjectSwiper/ProjectSwiper';

import { AppContextProvider } from '@/shared/context/AppContextProvider';

const Portfolio = () => {
  const { inspectMode } = useContext(AppContextProvider);

  return (
    <div className="mx-[300px] -mt-[80px] flex h-full w-[calc(100%-600px)] flex-col items-start justify-center border-red-500">
      <Stack gap="30px" className="mx-auto w-full min-w-[370px]">
        <ProjectSwiper filter={inspectMode} />
      </Stack>
    </div>
  );
};

export default Portfolio;
