import { ReactNode, useEffect, useState, Suspense } from 'react';
import { useParams } from 'react-router-dom';

import AccordionLeaseLifecycleBar from '@/components/LeaseLifecycleBar/AccordionLeaseLifecycleBar';

import { useUIContext } from '@/shared/context/UIContextProvider';
import { useAlert } from '@/contexts/Alert/AlertContext';

import { LeaseLifecycle } from '@/shared/enums';

import BuildingDetails from '@/components/BuildingDetails/BuildingDetails';
import BuildingModel from '@/components/BuildingModel/BuildingModelV2';
import { Loader } from '@/components/Loader/Loader';

import { generateMockProjects } from '@/components/ProjectSwiper/mockData';
import { Project } from '@/shared/interfaces/Project';
import { getProjectById } from '@/shared/data/data_connector';

const fakeProject = generateMockProjects(1)[0];
// we will use this project Id for every building for temporarily
const tempProjectId = '5bf16a9b-c56c-4f1b-84e2-c62ea03dcb85';
// const tempProjectId = '004bb518-66fc-4a38-a102-6e82ff4e6a1b';

const Building = () => {
  const { projectId, buildingId } = useParams<{
    projectId: string;
    buildingId: string;
  }>();
  const { setLeaseLifecycleComponent } = useUIContext();
  const { showAlert } = useAlert();

  const [project, setProject] = useState<Project | null>(null);

  useEffect(() => {
    if (projectId) {
      getProjectById(tempProjectId).then((value) => {
        if (value && value.buildings.length > 0) {
          setProject(value);
        } else {
          showAlert('Building not exists!', 'error');
        }
      });
    } else {
      showAlert(
        'There is something wrong, please check your connectivity!',
        'error'
      );
    }
  }, [projectId, buildingId, showAlert]);

  useEffect(() => {
    const details: Record<string, ReactNode> = {};

    Object.values(LeaseLifecycle).forEach((variant) => {
      details[variant] = (
        <BuildingDetails
          variant={variant}
          building={fakeProject.buildings[0]}
        />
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
    <div className="relative -mt-[80px] flex h-full w-full flex-col items-center justify-center border-red-500">
      <div className=" absolute left-1/2 mt-[140px] flex h-full w-1/2 items-center justify-start">
        <Suspense fallback={<Loader message="Roading building data..." />}>
          {project && project.buildings.length > 0 ? (
            <BuildingModel building={project?.buildings[0]} />
          ) : null}
        </Suspense>
      </div>
    </div>
  );
};

export default Building;
