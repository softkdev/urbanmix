import { ReactNode, useEffect } from 'react';

import AccordionLeaseLifecycleBar from '@/components/LeaseLifecycleBar/AccordionLeaseLifecycleBar';

import { useUIContext } from '@/shared/context/UIContextProvider';
import { generateMockProjects } from '@/components/ProjectSwiper/mockData';
import { LeaseLifecycle } from '@/shared/enums';
import BuildingDetails from '@/components/BuildingDetails/BuildingDetails';

const project = generateMockProjects(1)[0];

const Building = () => {
  const { setLeaseLifecycleComponent } = useUIContext();

  useEffect(() => {
    const details: Record<string, ReactNode> = {};

    Object.values(LeaseLifecycle).forEach((variant) => {
      details[variant] = (
        <BuildingDetails variant={variant} building={project.buildings[0]} />
      );
    });

    setLeaseLifecycleComponent(
      <AccordionLeaseLifecycleBar details={details} />
    );

    return () => {
      setLeaseLifecycleComponent(undefined);
    };
  }, [setLeaseLifecycleComponent]);

  return (
    <div className="-mt-[80px] flex h-full w-full flex-col items-center justify-center border-red-500">
      Building Page
    </div>
  );
};

export default Building;
