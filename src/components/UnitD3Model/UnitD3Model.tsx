import {
  useRef,
  useState,
  useEffect,
  Suspense,
  useMemo,
  useCallback,
} from 'react';
import * as THREE from 'three';

import { Canvas } from '@react-three/fiber';
import { Environment, OrbitControls } from '@react-three/drei';
import { OrbitControls as OrbitControlsImpl } from 'three-stdlib';

import { Unit } from '@/shared/interfaces/Project';
import { Loader } from '@/components/Loader/Loader';

import { D3Model, D3ModelHandle } from '../D3Model/D3Model';
import { materials } from '../D3Model/materials';
import { colorsByLeaseLifecycle } from '../LeaseLifecycleBar/LeaseStatusItem';

const staticAsset = `${window.location.protocol}//${window.location.host}/green_house_walls_small_apt_10d.glb`;

const mockUnitMeshId = 'apt_10d';

type UnitD3ModelProps = {
  unit: Unit;
  buildingModelPath: string;
};

export function UnitD3Model({ unit, buildingModelPath }: UnitD3ModelProps) {
  const ref = useRef<D3ModelHandle>(null);
  const orbitRef = useRef<OrbitControlsImpl>(null);

  const [target, setTarget] = useState<[number, number, number]>([0, 0, 0]);

  const moveCameraToTarget = useCallback((meshId: string) => {
    if (ref.current && orbitRef.current) {
      const mesh = ref.current.getMeshById(meshId);

      if (!mesh) {
        return;
      }

      const box = new THREE.Box3();
      box.setFromObject(mesh);

      const center = box.getCenter(new THREE.Vector3());

      setTarget([center.x, center.y, center.z]);

      const cameraPosition = orbitRef.current.object.position;

      const deltaX = cameraPosition.x - center.x;
      const deltaY = cameraPosition.y - center.y;
      const deltaZ = cameraPosition.z - center.z;

      const d = 10;
      const distance = orbitRef.current.getDistance();

      const newPosition = {
        x: center.x + (d / distance) * deltaX,
        y: center.y + (d / distance) * deltaY,
        z: center.z + (d / distance) * deltaZ,
      };

      orbitRef.current.object.position.set(
        newPosition.x,
        newPosition.y,
        newPosition.z
      );

      orbitRef.current.setPolarAngle(Math.PI / 3);
    } else {
      setTimeout(() => {
        moveCameraToTarget(meshId);
      }, 0);
    }
  }, []);

  useEffect(() => {
    setTimeout(() => {
      moveCameraToTarget(unit.meshId ? unit.meshId : mockUnitMeshId);
    }, 0);
  }, [moveCameraToTarget, unit.meshId]);

  const meshMaterialMap = useMemo(
    () => ({
      [unit.meshId ? unit.meshId : mockUnitMeshId]: materials.regular,
    }),
    [unit.meshId]
  );

  const outlineColor = useMemo(() => {
    if (unit) {
      return {
        visible: parseInt(
          colorsByLeaseLifecycle[unit.currentState].slice(1),
          16
        ),
        hidden: parseInt(
          colorsByLeaseLifecycle[unit.currentState].slice(1),
          16
        ),
        strength: 4,
      };
    }
    return undefined;
  }, [unit]);

  return (
    <Suspense fallback={<Loader title="Rendering Unit D3 Model..." />}>
      <Canvas>
        <D3Model
          ref={ref}
          url={unit.meshId ? buildingModelPath : staticAsset}
          meshMaterialMap={meshMaterialMap}
          mode="hardTransparent"
          selectedMeshIds={[unit.meshId ? unit.meshId : mockUnitMeshId]}
          outlineColor={outlineColor}
        />

        <OrbitControls ref={orbitRef} target={target} />

        <Environment preset="forest" />
      </Canvas>
    </Suspense>
  );
}
