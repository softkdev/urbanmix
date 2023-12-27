import { useEffect } from 'react';

import { Canvas, useLoader } from '@react-three/fiber';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { Environment, OrbitControls } from '@react-three/drei';

import { useAlert } from '@/contexts/Alert/AlertContext';

import { Building } from '@/shared/interfaces/Project';

type ModelProps = {
  url: string;
};

export const Model = ({ url }: ModelProps) => {
  const gltf = useLoader(GLTFLoader, url);

  // eslint-disable-next-line react/no-unknown-property
  return <primitive object={gltf.scene} />;
};

type BuildingModelProps = {
  building: Building;
};

export default function BuildingModel({ building }: BuildingModelProps) {
  const { showAlert } = useAlert();
  useEffect(() => {
    if (!building.modelPath) {
      showAlert('Not exists building model', 'error');
    }
  }, [building.modelPath, showAlert]);
  return (
    building.modelPath !== null && (
      <Canvas>
        <Model url={building.modelPath} />
        <OrbitControls
          target={building.cameraConf?.target || undefined}
          minDistance={building.cameraConf?.distance || undefined}
          maxDistance={building.cameraConf?.distance || undefined}
          enablePan={false}
          minPolarAngle={building.cameraConf?.polarAngle || undefined}
          maxPolarAngle={building.cameraConf?.polarAngle || undefined}
        />
        <Environment preset="sunset" />
      </Canvas>
    )
  );
}
