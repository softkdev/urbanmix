import { Suspense, useEffect } from 'react';

import { Canvas, useLoader } from '@react-three/fiber';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { Environment, OrbitControls } from '@react-three/drei';

import { useAlert } from '@/contexts/Alert/AlertContext';
import AnimationLogo from '@/components/AnimationLogo/AnimationLogo';

import { Building } from '@/shared/interfaces/Project';

type ModelProps = {
  url: string;
};

const Model = ({ url }: ModelProps) => {
  console.log(url);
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
    <div>
      {building.modelPath !== null && (
        <Canvas>
          <Suspense fallback={<AnimationLogo />}>
            <Model url={building.modelPath} />
            {building.cameraConf ? (
              <OrbitControls
                target={building.cameraConf.target}
                minDistance={building.cameraConf.distance}
                maxDistance={building.cameraConf.distance}
                enablePan={false}
                minPolarAngle={Math.PI / building.cameraConf.polarAngle}
                maxPolarAngle={Math.PI / building.cameraConf.polarAngle}
              />
            ) : (
              <OrbitControls
                target={[7, 13, 1]}
                minDistance={50}
                maxDistance={50}
                enablePan={false}
                minPolarAngle={Math.PI / 2.5}
                maxPolarAngle={Math.PI / 2.5}
              />
            )}
            <Environment preset="sunset" />
          </Suspense>
        </Canvas>
      )}
    </div>
  );
}
