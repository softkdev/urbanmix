import { useState } from 'react';
import { Stack, Typography } from '@mui/material';
import { useAlert } from '@/contexts/Alert/AlertContext';
import { useLoading } from '@/shared/context/UIContextProvider';
import { getProjectById, saveProject } from '@/shared/data/data_connector';
import { Project } from '@/shared/interfaces/Project';

import { ConfirmButtons } from '../shared/ConfirmButtons/ConfirmButtons';
import { Input } from '../shared/Inputs/Input';

export type NewProjectModalContentProps = {
  onClose(): void;
};

export function NewProjectModalContent({
  onClose,
}: NewProjectModalContentProps) {
  const { showAlert } = useAlert();
  const { createLoading } = useLoading();

  const [projectName, setProjectName] = useState('');
  const [clientName, setClientName] = useState('');
  const [address, setAddress] = useState('');
  const [buildingName, setBuildingName] = useState('');
  const [buildingType, setBuildingType] = useState('');
  const [yearBuilt, setYearBuilt] = useState(new Date().getFullYear());

  const handleSaveProject = async () => {
    const projectId = projectName.split(' ').join('_').toLowerCase();

    const loader = createLoading();

    loader.startLoading({
      title: 'Saving new building...',
    });

    const oldProject = await getProjectById(projectId);

    if (oldProject) {
      showAlert(
        'Already exists project with same name, Please change project name',
        'warning'
      );

      loader.stopLoading();

      return;
    }

    const newProject: Project = {
      id: projectId,
      clientName,
      buildings: [
        {
          id: 1,
          floors: 0,
          yearBuilt,
          type: buildingType as 'Residential' | 'Commercial' | 'Industrial',
          '3dData': {
            cameraConf: {
              polarAngle: 1,
              distance: 49,
              target: [-0.8, 15.5, 2.7],
            },
          },
          coverImagePath: null,
          unitSummary: {
            affordableRent: {
              sumOfAffordableRent: 0,
              units: 0,
              sumOfSQFT: 0,
            },
            summariesByType: {},
            marketRent: {
              sumOfSQFT: 0,
              sumOfMarketRent: 0,
              units: 0,
            },
            unitCnt: {
              TURNOVER: {},
              INSPECT: {},
              LEASE: {},
              DONE: {},
              NOTICE: {},
            },
          },
          modelPath: null,
          name: buildingName,
        },
      ],
      name: projectName,
      address,
      coverImagePath: null,
    };

    await saveProject(newProject);

    loader.stopLoading();
    onClose();
  };

  const anyEmpty =
    [projectName, clientName, address, buildingName, buildingType].findIndex(
      (item) => item.trim() === ''
    ) !== -1;

  return (
    <Stack
      gap="24px"
      className="relative w-[500px] rounded-[10px] bg-neutral-950 p-24"
    >
      <Typography variant="h4" className="!text-white">
        Add New Building
      </Typography>

      <Input
        onChange={(e) => setProjectName(e.currentTarget.value)}
        value={projectName}
        type="text"
        fullWidth
        placeholder="Project Name*"
        className="border border-primary text-stone-200"
        required
      />

      <Input
        onChange={(e) => setClientName(e.currentTarget.value)}
        value={clientName}
        type="text"
        fullWidth
        placeholder="Project Client Name*"
        className="border border-primary text-stone-200"
        required
      />

      <Input
        onChange={(e) => setAddress(e.currentTarget.value)}
        value={address}
        type="text"
        fullWidth
        placeholder="Project Address*"
        className="border border-primary text-stone-200"
        required
      />

      <Input
        onChange={(e) => setBuildingName(e.currentTarget.value)}
        value={buildingName}
        type="text"
        fullWidth
        placeholder="Building Name*"
        className="border border-primary text-stone-200"
        required
      />

      <Input
        onChange={(e) => setBuildingType(e.currentTarget.value)}
        value={buildingType}
        type="text"
        fullWidth
        placeholder="Building Type*"
        className="border border-primary text-stone-200"
        required
      />

      <Input
        onChange={(e) => setYearBuilt(+e.currentTarget.value)}
        value={yearBuilt}
        type="number"
        inputProps={{
          min: '1500',
          max: `${new Date().getFullYear()}`,
        }}
        fullWidth
        placeholder="Year Built*"
        className="border border-primary text-stone-200"
        required
      />

      <ConfirmButtons
        confirm={{
          label: 'Create',
          disabled: anyEmpty,
          onClick: handleSaveProject,
        }}
        cancel={{
          label: 'Cancel',
          onClick: onClose,
        }}
      />
    </Stack>
  );
}
