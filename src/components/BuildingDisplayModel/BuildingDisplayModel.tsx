import { useEffect, useMemo, useRef, Suspense } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { Environment, OrbitControls } from '@react-three/drei';
import { Stack } from '@mui/material';

import { useAlert } from '@/contexts/Alert/AlertContext';

import { Building, Unit } from '@/shared/interfaces/Project';
import { Loader } from '@/components/Loader/Loader';
import { LeaseLifecycle } from '@/shared/enums';

import { D3Model } from '../D3Model/D3Model';
import { leaseLifecycleStateToColor } from '../BuildingModel/BuildingModel';

type BuildingDisplayModelProps = {
  building: Building;
  units: Unit[];
  statusFilter: LeaseLifecycle[];
};

export default function BuildingDisplayModel({
  building,
  units,
  statusFilter,
}: BuildingDisplayModelProps) {
  const { showAlert } = useAlert();

  const d3ModelRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!building.modelPath) {
      showAlert('Not exists building model', 'error');
    }
  }, [building.modelPath, showAlert]);

  const { meshMaterialMap, d3ModelMode } = useMemo(() => {
    const tempMap = new Map<string, Unit>();
    const tempMeshMaterialMap: Record<string, THREE.Material> = {};
    const isChecklistEmpty = !statusFilter || statusFilter.length === 0;
    let tempD3ModelMode: 'standard' | 'transparent' = 'standard';

    tempD3ModelMode = isChecklistEmpty ? 'standard' : 'transparent';

    units.forEach((unit) => {
      if (!unit.meshId) {
        return;
      }

      const currentStatus =
        Array.isArray(unit.currentState) && unit.currentState.length > 0
          ? unit.currentState[unit.currentState.length - 1]
          : (unit.currentState as LeaseLifecycle) || LeaseLifecycle.NOTICE;

      tempMap.set(unit.meshId, unit);

      if (
        tempD3ModelMode !== 'standard' &&
        !statusFilter.includes(currentStatus)
      ) {
        return;
      }
      tempMeshMaterialMap[unit.meshId] =
        leaseLifecycleStateToColor[currentStatus];
    });

    return {
      meshMaterialMap: tempMeshMaterialMap,
      d3ModelMode: tempD3ModelMode,
    };
  }, [statusFilter, units]);

  return (
    <Stack
      justifyContent="flex-start"
      alignItems="center"
      className="h-full w-full"
    >
      {building.modelPath !== null && (
        <Suspense fallback={<Loader title="Rendering 3D..." center />}>
          <Canvas ref={d3ModelRef}>
            <D3Model
              url={building.modelPath}
              meshMaterialMap={meshMaterialMap}
              mode={d3ModelMode}
            />
            <OrbitControls
              target={building['3dData'].cameraConf.target}
              minDistance={building['3dData'].cameraConf.distance || 0}
              maxDistance={building['3dData'].cameraConf.distance || 0}
              enablePan={false}
              enableRotate={false}
              minPolarAngle={building['3dData'].cameraConf.polarAngle || 0}
              maxPolarAngle={
                (building['3dData'].cameraConf.polarAngle || 0) * 1.2
              }
            />
            <Environment preset="sunset" />
            <gridHelper
              // eslint-disable-next-line react/no-unknown-property
              args={[100, 100, 0xc1c1c1, 0x8d8d8d]}
            />
          </Canvas>
        </Suspense>
      )}
    </Stack>
  );
}
