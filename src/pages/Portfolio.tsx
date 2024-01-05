import { useContext } from 'react';
import { Stack } from '@mui/material';

import ProjectSwiper from '@/components/ProjectSwiper/ProjectSwiper';

import { AppContextProvider } from '@/shared/context/AppContextProvider';

const Portfolio = () => {
  const { inspectMode } = useContext(AppContextProvider);

  return (
    <div className="-mt-[80px] flex h-full w-full flex-col items-start justify-center border-red-500">
      <Stack gap="30px" className="ml-[300px] w-[calc(100%-400px)]">
        <ProjectSwiper filter={inspectMode} />
      </Stack>
    </div>
  );
};

export default Portfolio;
