import { useEffect, useCallback, useState, Suspense } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

import { useUIContext } from '@/shared/context/UIContextProvider';
import { useAlert } from '@/contexts/Alert/AlertContext';

import { isFile, isString } from '@/helpers/common';

import BuildingModelEdit from '@/components/BuildingModelEdit/BuildingModelEdit';
import type { Parameters } from '@/components/BuildingModelEdit/BuildingModelEdit';
import { Loader } from '@/components/Loader/Loader';

import { Project } from '@/shared/interfaces/Project';
import {
  getProjectById,
  uploadGlbFile,
  saveProject,
} from '@/shared/data/data_connector';

const BuildingModelUpload = () => {
  const navigator = useNavigate();
  const { projectId, buildingId } = useParams<{
    projectId: string;
    buildingId: string;
  }>();
  const { setLeaseLifecycle } = useUIContext();
  const { showAlert } = useAlert();

  const [project, setProject] = useState<Project | null>(null);
  const [isSaving, setIsSaving] = useState(false);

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
    setLeaseLifecycle({
      mode: 'none',
    });

    return () => {
      setLeaseLifecycle({
        mode: 'standard',
      });
    };
  }, [setLeaseLifecycle]);

  const handleChangeParameters = useCallback(
    async (parameters: Parameters) => {
      if (!project) {
        showAlert('There is no project', 'error');
        return;
      }

      setIsSaving(true);

      let fileUrl: string = '';

      if (isString(parameters.file)) {
        fileUrl = parameters.file;
      }

      if (isFile(parameters.file)) {
        const result = await uploadGlbFile(
          parameters.file,
          project.id,
          `${project.buildings[0].id}`
        );

        if (result === null) {
          showAlert('Model uploading is failed', 'error');
          setIsSaving(false);
          return;
        }

        fileUrl = result;
      }

      const result = await saveProject({
        ...project,
        buildings: [
          {
            ...project.buildings[0],
            modelPath: fileUrl,
            '3dData': {
              cameraConf: {
                target: parameters.target,
                distance: parameters.distance,
                polarAngle: parameters.polarAngle,
              },
            },
            units: parameters.units,
          },
        ],
      });

      setIsSaving(false);

      if (!result) {
        showAlert('Project updating is failed', 'error');
      } else {
        showAlert('Project is successfully updated', 'success');
        navigator(`/projects/${projectId}/${buildingId}`);
      }
    },
    [buildingId, navigator, project, projectId, showAlert]
  );

  return (
    <div className="relative flex h-full w-full items-center justify-center border-red-500">
      <Suspense fallback={<Loader message="Roading building data..." />}>
        {project && project.buildings.length > 0 ? (
          <BuildingModelEdit
            building={project?.buildings[0]}
            onChangeParameters={handleChangeParameters}
          />
        ) : null}
      </Suspense>
      {isSaving ? (
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <Loader message="Saving building parameters..." />
        </div>
      ) : null}
    </div>
  );
};

export default BuildingModelUpload;
