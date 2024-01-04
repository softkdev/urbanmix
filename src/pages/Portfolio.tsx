import { useContext } from 'react';
import { Stack } from '@mui/material';

import ProjectSwiper from '@/components/ProjectSwiper/ProjectSwiper';

import { AppContextProvider } from '@/shared/context/AppContextProvider';

const Portfolio = () => {
  const { inspectMode } = useContext(AppContextProvider);

  return (
    <div className="-mt-[80px] flex h-full w-full flex-col items-center justify-center border-red-500">
      <Stack gap="30px" className="w-[calc(100%-600px)]">
        <ProjectSwiper filter={inspectMode} />
      </Stack>
    </div>
  );
};

export default Portfolio;
