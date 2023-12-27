import { useCallback, useState, useMemo } from 'react';
import { Stack, Button, Typography } from '@mui/material';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { Environment, OrbitControls, Sphere } from '@react-three/drei';
import { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { isFile } from '@/helpers/common';

import { Building } from '@/shared/interfaces/Project';
import { useAlert } from '@/contexts/Alert/AlertContext';

import { Model } from './BuildingModelV2';
import ModelParameters from './ModelParamers';

const redColor = new THREE.MeshStandardMaterial({ color: '#f87171' });

export type Parameters = {
  file: string | File;
  target: [number, number, number];
  distance: number;
  polarAngle: number;
};

type BuildingModelProps = {
  building: Building;
  onChangeParameters(parameters: Parameters): void;
};

export default function BuildingModel({
  building,
  onChangeParameters,
}: BuildingModelProps) {
  const { showAlert } = useAlert();

  const [parameters, setParameters] = useState<
    Omit<Parameters, 'file'> & { file: string | File | null }
  >({
    file: building.modelPath || null,
    distance: 0,
    polarAngle: 0,
    target: [0, 0, 0],
  });

  const handleChangeTarget = useCallback(
    (target: [number, number, number]) =>
      setParameters((_prev) => ({
        ..._prev,
        target,
      })),
    []
  );

  const handleChangeFile = useCallback(
    (file: File) =>
      setParameters((_prev) => ({
        ..._prev,
        file,
      })),
    []
  );

  const handleChangeOrbit = useCallback((controls: OrbitControlsImpl) => {
    const distance = controls.getDistance();
    const polarAngle = controls.getPolarAngle();
    const tempTarget = controls.target;

    setParameters((prev) => ({
      ...prev,
      distance,
      polarAngle,
      target: [tempTarget.x, tempTarget.y, tempTarget.z],
    }));
  }, []);

  const handleSave = () => {
    if (!parameters.file) {
      showAlert('Please select model', 'error');

      return;
    }

    onChangeParameters(parameters as Parameters);
  };

  const handleInit = () => {
    setParameters({
      file: building.modelPath || null,
      distance: 0,
      polarAngle: 0,
      target: [0, 0, 0],
    });
  };

  const modelUrl = useMemo(() => {
    if (!parameters.file) {
      return null;
    }

    if (isFile(parameters.file)) {
      return URL.createObjectURL(parameters.file);
    }

    return parameters.file;
  }, [parameters.file]);

  return (
    <Stack
      justifyContent="space-between"
      direction="row"
      alignItems="center"
      className="h-[600px] w-full px-[200px]"
      gap="30px"
    >
      <Stack gap="20px">
        <ModelParameters
          file={parameters.file}
          target={parameters.target}
          distance={parameters.distance}
          polarAngle={parameters.polarAngle}
          onChangeTarget={handleChangeTarget}
          onChangeFile={handleChangeFile}
        />
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="flex-end"
          gap="16px"
        >
          <Button
            variant="contained"
            onClick={handleSave}
            color="secondary"
            className="min-w-[200px] rounded bg-[rgba(245,40,169,0.60)] px-5 py-3  text-base font-semibold leading-5 tracking-[.4px]"
          >
            Save
          </Button>
          <Button
            variant="outlined"
            onClick={handleInit}
            color="secondary"
            className="min-w-[200px] rounded px-5 py-3  text-base font-semibold leading-5 tracking-[.4px]"
          >
            Cancel
          </Button>
        </Stack>
      </Stack>
      {modelUrl !== null ? (
        <Canvas>
          <Model url={modelUrl} />
          <Sphere
            args={[1, 16, 16, 0, Math.PI * 2, 0, Math.PI * 2]}
            position={parameters.target}
            material={redColor}
          />
          <OrbitControls
            target={parameters.target}
            onChange={(e) => {
              if (e) {
                handleChangeOrbit(e.target as unknown as OrbitControlsImpl);
              }
            }}
          />
          <Environment preset="sunset" />
        </Canvas>
      ) : (
        <Typography variant="h1" className="text-red-500">
          There is no Model. Please upload a new model
        </Typography>
      )}
    </Stack>
  );
}
