/* eslint-disable react/no-unknown-property */
import { useEffect, useMemo, memo, useState } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { Environment, OrbitControls } from '@react-three/drei';
import { Stack } from '@mui/material';

import { useAlert } from '@/contexts/Alert/AlertContext';

import { Building, Unit } from '@/shared/interfaces/Project';
import { LeaseLifecycle } from '@/shared/enums';

import { leaseLifecycleStateToColor } from '../BuildingModel/BuildingModel';
import D3ModelCapture from '../D3Model/D3ModelCapture';

type BuildingDisplayModelProps = {
  building: Building;
  units: Unit[];
  statusFilter: LeaseLifecycle[];
  onThumbnailCapture: (thumbnail: string) => void;
};

export default memo(function BuildingDisplayModel({
  building,
  units,
  statusFilter,
  onThumbnailCapture,
}: BuildingDisplayModelProps) {
  const [capturedImage, setCapturedImage] = useState<string | null>(null);

  const { showAlert } = useAlert();

  const handleCapture = (imageSrc: string) => {
    setCapturedImage(imageSrc);
    onThumbnailCapture(imageSrc);
  };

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

  const { target, distance, polarAngle } = useMemo(() => {
    return {
      target: building['3dData'].cameraConf.target,
      distance: building['3dData'].cameraConf.distance,
      polarAngle: building['3dData'].cameraConf.polarAngle,
    };
  }, [building]);

  if (!building.modelPath)
    return (
      <Stack
        justifyContent="flex-start"
        alignItems="center"
        className="h-full w-full"
      />
    );

  return (
    <Stack
      justifyContent="flex-start"
      alignItems="center"
      className="h-full w-full"
    >
      {!capturedImage ? (
        <Canvas key={building.id}>
          <D3ModelCapture
            url={building.modelPath}
            meshMaterialMap={meshMaterialMap}
            mode={d3ModelMode}
            onCapture={handleCapture}
          />

          <OrbitControls
            target={target}
            minDistance={distance || 0}
            maxDistance={distance || 0}
            enablePan={false}
            enableRotate={false}
            minPolarAngle={polarAngle || 0}
            maxPolarAngle={(polarAngle || 0) * 1.2}
          />
          <Environment preset="sunset" />
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[100, 100]} />
            <meshStandardMaterial color={0x8c8c8c} />
          </mesh>
        </Canvas>
      ) : (
        <img
          src={capturedImage}
          alt={building.name}
          style={{ width: '300px', height: '300px' }}
        />
      )}
    </Stack>
  );
});
