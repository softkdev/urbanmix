import { useEffect, useState, useMemo } from 'react';

import { Canvas } from '@react-three/fiber';
import { Environment, OrbitControls } from '@react-three/drei';
import { Menu, MenuItem, PopoverPosition } from '@mui/material';

import { useAlert } from '@/contexts/Alert/AlertContext';

import { Building } from '@/shared/interfaces/Project';
import { LeaseLifecycle } from '@/shared/enums';

import { Model } from './Model';

type BuildingModelProps = {
  building: Building;
  expandedStatus: LeaseLifecycle[];
  selectedUnitIds: string[];
  onSelectUnit(unitId: string): void;
  onChangeUnitStatus(unitId: string, newState: LeaseLifecycle): void;
};

export default function BuildingModel({
  building,
  expandedStatus,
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

  const { meshIdsMap, meshMap } = useMemo(() => {
    const tempMap = new Map<string, string>();
    const tempMeshMap: Record<string, LeaseLifecycle> = {};

    building.units.forEach((unit) => {
      if (unit.meshId) {
        tempMap.set(unit.meshId, unit.id);
        tempMeshMap[unit.meshId] = unit.currentState;
      }
    });

    return { meshIdsMap: tempMap, meshMap: tempMeshMap };
  }, [building.units]);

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

  return (
    <>
      {building.modelPath !== null && (
        <Canvas onClick={handleContextMenu(hoveredMeshId)}>
          <Model
            url={building.modelPath}
            meshMap={meshMap}
            setHoveredMeshId={setHoveredMeshId}
            hoveredMeshId={hoveredMeshId}
            selectedMeshIds={selectedMeshIds}
            expandedStatus={expandedStatus}
          />

          <OrbitControls
            target={building['3dData'].cameraConf.target}
            minDistance={building['3dData'].cameraConf.distance || 0}
            maxDistance={building['3dData'].cameraConf.distance || 0}
            enablePan={false}
            minPolarAngle={building['3dData'].cameraConf.polarAngle || 0}
            maxPolarAngle={building['3dData'].cameraConf.polarAngle || 0}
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
