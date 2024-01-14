import { useEffect, useState, Suspense } from 'react';
import { Link, useParams } from 'react-router-dom';

import AccordionLeaseLifecycleBar from '@/components/LeaseLifecycleBar/AccordionLeaseLifecycleBar';
import { rowsByMenu } from '@/components/LeaseLifecycleBar/LeaseLifecycleTable/mockData';

import { useUIContext } from '@/shared/context/UIContextProvider';
import { useAlert } from '@/contexts/Alert/AlertContext';

import BuildingModel from '@/components/BuildingModel/BuildingModelV2';
import { Loader } from '@/components/Loader/Loader';

import { Project } from '@/shared/interfaces/Project';
import { getProjectById } from '@/shared/data/data_connector';

import { LeaseLifecycle } from '@/shared/enums';
import {
  bathroomsColumn,
  bedroomsColumn,
  leaseEndColumn,
  rentColumn,
  sqftColumn,
  statusColumn,
  unitIdColumn,
} from '@/components/LeaseLifecycleBar/config';
import { Button } from '@mui/material';
import { useAuth } from '@/shared/context/AuthProvider';

const Building = () => {
  const { projectId, buildingId } = useParams<{
    projectId: string;
    buildingId: string;
  }>();
  const { setLeaseLifecycle } = useUIContext();
  const { showAlert } = useAlert();
  const { userData } = useAuth();

  const [project, setProject] = useState<Project | null>(null);

  useEffect(() => {
    if (projectId) {
      getProjectById(projectId).then((value) => {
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
    if (project && project.buildings.length > 0) {
      Object.values(LeaseLifecycle).forEach((v) => {
        rowsByMenu[v] = project.buildings[0].units
          .filter((unit) => unit.currentState === v)
          .map((unit) => ({
            // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
            [unitIdColumn.id]: unit.name || unit.id,
            [bedroomsColumn.id]: unit.numBedrooms,
            [bathroomsColumn.id]: unit.numBathrooms,
            [sqftColumn.id]: unit.sqft,
            [leaseEndColumn.id]: new Date(),
            [rentColumn.id]: 3200,
            [statusColumn.id]: Math.floor(Math.random() * 100),
          }));
      });

      setLeaseLifecycle({
        mode: 'component',
        component: <AccordionLeaseLifecycleBar rowsByMenu={rowsByMenu} />,
      });
    }

    return () => {
      setLeaseLifecycle({ mode: 'standard' });
    };
  }, [project, setLeaseLifecycle]);

  return (
    <div className="relative -mt-[80px] flex h-full w-full flex-col items-center justify-center border-red-500">
      <div className=" absolute left-1/2 mt-[140px] flex h-full w-1/2 items-center justify-start">
        <Suspense fallback={<Loader message="Roading building data..." />}>
          {project && project.buildings.length > 0 ? (
            <BuildingModel building={project?.buildings[0]} />
          ) : null}
        </Suspense>
        {userData?.isDev && (
          <Link to={`/projects/${projectId}/${buildingId}/model`}>
            <Button variant="outlined" className="absolute right-4 top-0">
              Edit Project
            </Button>
          </Link>
        )}
      </div>
    </div>
  );
};

export default Building;
