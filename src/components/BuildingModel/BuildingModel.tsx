import { useEffect, useState, useMemo, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import * as THREE from 'three';

import { Canvas } from '@react-three/fiber';
import { Environment, OrbitControls } from '@react-three/drei';
import { Popover, PopoverPosition, Stack, Button } from '@mui/material';

import ArrowRightAltIcon from '@mui/icons-material/ArrowRightAlt';
import SaveAsOutlinedIcon from '@mui/icons-material/SaveAsOutlined';

import { useAlert } from '@/contexts/Alert/AlertContext';

import { Building, Unit } from '@/shared/interfaces/Project';
import { LeaseLifecycle } from '@/shared/enums';
import {
  SubStateType,
  subStateMap,
} from '@/components/LeaseLifecycleBar/config';
import { UnitStateForm } from '@/components/UnitStateForm/UnitStateForm';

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
  onChangeUnitStatus(
    unitId: string,
    newState: LeaseLifecycle,
    newSubState?: SubStateType
  ): void;
};

export default function BuildingModel({
  building,
  expandedStatus,
  subStatus,
  selectedUnitIds,
  onSelectUnit,
  onChangeUnitStatus,
}: BuildingModelProps) {
  const { projectId, buildingId } = useParams<{
    projectId: string;
    buildingId: string;
  }>();

  const { showAlert } = useAlert();

  const [hoveredMeshId, setHoveredMeshId] = useState<string | null>(null);
  const [anchor, setAnchor] = useState<{
    position: PopoverPosition;
    unit: Unit;
    currentState: LeaseLifecycle;
    currentSubState: SubStateType;
  } | null>(null);

  useEffect(() => {
    if (!building.modelPath) {
      showAlert('Not exists building model', 'error');
    }
  }, [building.modelPath, showAlert]);

  const { meshIdsMap, meshMaterialMap, d3ModelMode } = useMemo(() => {
    const tempMap = new Map<string, Unit>();
    const tempMeshMaterialMap: Record<string, THREE.Material> = {};

    const isChecklistEmpty = !expandedStatus || expandedStatus.length === 0;

    const tempD3ModelMode: 'standard' | 'transparent' = isChecklistEmpty
      ? 'standard'
      : 'transparent';

    building.units.forEach((unit) => {
      if (!unit.meshId) {
        return;
      }

      tempMap.set(unit.meshId, unit);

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

      const unit = meshIdsMap.get(meshId);

      if (!unit) {
        return;
      }

      onSelectUnit(unit.id);

      setAnchor({
        position: {
          top: event.clientY,
          left: event.clientX,
        },
        unit,
        currentState: unit.currentState,
        currentSubState: unit.currentSubState,
      });
    };

  const handleClose = () => {
    setAnchor(null);
  };

  const handleHoveredMeshId = useCallback((meshId: string | null) => {
    if (meshId && meshId.includes('apt_')) {
      setHoveredMeshId(meshId);
    } else {
      setHoveredMeshId(null);
    }
  }, []);

  const handleChangeUnit = useCallback(() => {
    if (!projectId || !buildingId || !anchor) {
      return;
    }

    onChangeUnitStatus(
      anchor.unit.id,
      anchor.currentState,
      anchor.currentSubState
    );

    handleClose();
  }, [anchor, buildingId, onChangeUnitStatus, projectId]);

  const handleChangeCurrentState = (state: LeaseLifecycle) => {
    setAnchor((prev) => {
      if (prev) {
        return {
          ...prev,
          currentState: state,
          currentSubState: Object.values(subStateMap[state])[0] as SubStateType,
        };
      }

      return null;
    });
  };

  const handleChangeCurrentSubState = (subState: SubStateType) => {
    setAnchor((prev) => {
      if (prev) {
        return {
          ...prev,
          currentSubState: subState,
        };
      }

      return null;
    });
  };

  const currentState = anchor ? anchor.currentState : LeaseLifecycle.NOTICE;
  const subStateList = Object.values(subStateMap[currentState]);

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
      <Popover
        open={Boolean(anchor)}
        onClose={handleClose}
        anchorReference="anchorPosition"
        anchorPosition={anchor?.position}
        slotProps={{
          paper: {
            className: 'bg-black',
          },
        }}
      >
        {anchor !== null ? (
          <UnitStateForm
            unitId={anchor.unit.id}
            currentState={anchor.currentState}
            currentSubState={anchor.currentSubState}
            subStateList={subStateList}
            onChangeCurrentState={handleChangeCurrentState}
            onChangeCurrentSubState={handleChangeCurrentSubState}
          >
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              gap="24px"
            >
              <Button
                variant="contained"
                endIcon={<ArrowRightAltIcon className="text-white" />}
                fullWidth
              >
                <Link
                  to={`/projects/${projectId}/${buildingId}/units/${anchor.unit.id}`}
                >
                  Details
                </Link>
              </Button>
              <Button
                variant="contained"
                endIcon={<SaveAsOutlinedIcon className="text-white" />}
                onClick={handleChangeUnit}
                fullWidth
              >
                Save
              </Button>
            </Stack>
          </UnitStateForm>
        ) : null}
      </Popover>
    </>
  );
}
