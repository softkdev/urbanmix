import { useEffect, useState, useMemo, useCallback } from 'react';
import * as THREE from 'three';

import { Canvas } from '@react-three/fiber';
import { Environment, OrbitControls } from '@react-three/drei';
import { Menu, MenuItem, PopoverPosition } from '@mui/material';

import { useAlert } from '@/contexts/Alert/AlertContext';

import { Building } from '@/shared/interfaces/Project';
import { LeaseLifecycle } from '@/shared/enums';
import { SubStateType } from '@/components/LeaseLifecycleBar/config';

import { D3Model } from '../D3Model/D3Model';
import { materials } from '../D3Model/materials';

export const leaseLifecycleStateToColor = {
  [LeaseLifecycle.NOTICE]: materials.regular,
  [LeaseLifecycle.INSPECT]: materials.inspect,
  [LeaseLifecycle.TURNOVER]: materials.construct,
  [LeaseLifecycle.LEASE]: materials.lease,
  [LeaseLifecycle.DONE]: materials.regular,
};

type BuildingModelProps = {
  building: Building;
  expandedStatus: LeaseLifecycle[];
  subStatus: SubStateType | null;
  selectedUnitIds: string[];
  onSelectUnit(unitId: string): void;
  onChangeUnitStatus(unitId: string, newState: LeaseLifecycle): void;
};

export default function BuildingModel({
  building,
  expandedStatus,
  subStatus,
  selectedUnitIds,
  onSelectUnit,
  onChangeUnitStatus,
}: BuildingModelProps) {
  const { showAlert } = useAlert();

  const [hoveredMeshId, setHoveredMeshId] = useState<string | null>(null);
  const [menuPosition, setMenuPosition] = useState<PopoverPosition | undefined>(
    undefined
  );
  const [selectedMeshId, setSelectedMeshId] = useState<string | null>(null);

  useEffect(() => {
    if (!building.modelPath) {
      showAlert('Not exists building model', 'error');
    }
  }, [building.modelPath, showAlert]);

  const { meshIdsMap, meshMaterialMap, d3ModelMode } = useMemo(() => {
    const tempMap = new Map<string, string>();
    const tempMeshMaterialMap: Record<string, THREE.Material> = {};

    const isChecklistEmpty = !expandedStatus || expandedStatus.length === 0;

    const tempD3ModelMode: 'standard' | 'transparent' = isChecklistEmpty
      ? 'standard'
      : 'transparent';

    building.units.forEach((unit) => {
      if (!unit.meshId) {
        return;
      }

      tempMap.set(unit.meshId, unit.id);

      if (
        tempD3ModelMode !== 'standard' &&
        !expandedStatus.includes(unit.currentState)
      ) {
        return;
      }

      if (subStatus && subStatus !== unit.currentSubState) {
        return;
      }

      tempMeshMaterialMap[unit.meshId] =
        leaseLifecycleStateToColor[unit.currentState];
    });

    return {
      meshIdsMap: tempMap,
      meshMaterialMap: tempMeshMaterialMap,
      d3ModelMode: tempD3ModelMode,
    };
  }, [building.units, expandedStatus, subStatus]);

  const selectedMeshIds = useMemo(() => {
    const tempMap = new Map<string, boolean>();

    selectedUnitIds.forEach((unitId) => {
      tempMap.set(unitId, true);
    });

    return building.units
      .filter((unit) => tempMap.get(unit.id))
      .map((unit) => unit.meshId)
      .filter((item) => item) as string[];
  }, [building.units, selectedUnitIds]);

  const handleContextMenu =
    (meshId: string | null) =>
    (event: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
      if (!meshId) {
        return;
      }

      const unitId = meshIdsMap.get(meshId);

      if (unitId) {
        onSelectUnit(unitId);
      }

      setSelectedMeshId(meshId);

      setMenuPosition({
        top: event.clientY,
        left: event.clientX,
      });
    };

  const handleClose = () => {
    setMenuPosition(undefined);
    setSelectedMeshId(null);
  };

  const handleClickMesh = (newStatus: LeaseLifecycle) => {
    if (!selectedMeshId) {
      return;
    }

    const unitId = meshIdsMap.get(selectedMeshId);

    if (unitId) {
      onChangeUnitStatus(unitId, newStatus);
    }
  };

  const handleHoveredMeshId = useCallback((meshId: string | null) => {
    if (meshId && meshId.includes('apt_')) {
      setHoveredMeshId(meshId);
    } else {
      setHoveredMeshId(null);
    }
  }, []);

  return (
    <>
      {building.modelPath !== null && (
        <Canvas onClick={handleContextMenu(hoveredMeshId)}>
          <D3Model
            url={building.modelPath}
            meshMaterialMap={meshMaterialMap}
            setHoveredMeshId={handleHoveredMeshId}
            hoveredMeshId={hoveredMeshId}
            selectedMeshIds={selectedMeshIds}
            mode={d3ModelMode}
          />

          <OrbitControls
            target={building['3dData'].cameraConf.target}
            minDistance={building['3dData'].cameraConf.distance || 0}
            maxDistance={building['3dData'].cameraConf.distance || 0}
            enablePan={false}
            minPolarAngle={building['3dData'].cameraConf.polarAngle || 0}
            maxPolarAngle={
              (building['3dData'].cameraConf.polarAngle || 0) * 1.2
            }
          />

          <Environment preset="sunset" />
        </Canvas>
      )}
      <Menu
        open={Boolean(menuPosition)}
        onClose={handleClose}
        anchorReference="anchorPosition"
        anchorPosition={menuPosition}
      >
        {Object.values(LeaseLifecycle).map((item) => (
          <MenuItem onClick={() => handleClickMesh(item)} key={item}>
            {item}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
