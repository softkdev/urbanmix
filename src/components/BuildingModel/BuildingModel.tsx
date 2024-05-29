/* eslint-disable react/no-unknown-property */
import {
  useEffect,
  useState,
  useMemo,
  useCallback,
  useRef,
  Suspense,
} from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { Environment, GradientTexture, OrbitControls } from '@react-three/drei';
import {
  Stack,
  Typography,
  Divider,
  IconButton,
  ClickAwayListener,
  Popover,
  PopoverPosition,
} from '@mui/material';

import { useAlert } from '@/contexts/Alert/AlertContext';

import { Building, Unit } from '@/shared/interfaces/Project';
import { LeaseLifecycle, AnalyzingFilter } from '@/shared/enums';
import { SubStateType } from '@/components/LeaseLifecycleBar/config';
import { Loader } from '@/components/Loader/Loader';
import AppIcon from '@/components/shared/AppIcon/AppIcon';

import { D3Model } from '../D3Model/D3Model';
import { materials, getMaterialBetweenRedToGreen } from '../D3Model/materials';

export const leaseLifecycleStateToColor = {
  [LeaseLifecycle.NOTICE]: materials.regular,
  [LeaseLifecycle.INSPECT]: materials.inspect,
  [LeaseLifecycle.TURNOVER]: materials.construct,
  [LeaseLifecycle.LEASE]: materials.lease,
  [LeaseLifecycle.DONE]: materials.regular,
};

type BuildingModelProps = {
  building: Building;
  units: Unit[];
  analyzingFilter: AnalyzingFilter;
  expandedStatus: LeaseLifecycle[];
  subStatus: SubStateType | null;
  selectedUnitIds: string[];
  onSelectUnit(unitId: string): void;
  onHoverUnit(unitId: string | null): void;
};

export default function BuildingModel({
  building,
  units,
  analyzingFilter,
  expandedStatus,
  subStatus,
  selectedUnitIds,
  onSelectUnit,
  onHoverUnit,
}: BuildingModelProps) {
  const { showAlert } = useAlert();

  const [hoveredMeshId, setHoveredMeshId] = useState<string | null>(null);
  const d3ModelRef = useRef<HTMLCanvasElement>(null);
  const [anchor, setAnchor] = useState<{
    unit: Unit;
    position: PopoverPosition;
  } | null>(null);

  const cursorPosition = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  useEffect(() => {
    if (!building.modelPath) {
      showAlert('Not exists building model', 'error');
    }
  }, [building.modelPath, showAlert]);

  useEffect(() => {
    const mousePositionTracker = (e: MouseEvent) => {
      cursorPosition.current = {
        x: e.pageX,
        y: e.pageY,
      };
    };

    document.addEventListener('mousemove', mousePositionTracker);

    return () => {
      document.removeEventListener('mousemove', mousePositionTracker);
    };
  }, []);

  const { meshIdsMap, meshMaterialMap, d3ModelMode } = useMemo(() => {
    const tempMap = new Map<string, Unit>();
    const tempMeshMaterialMap: Record<string, THREE.Material> = {};

    let tempD3ModelMode: 'standard' | 'transparent' = 'standard';

    switch (analyzingFilter) {
      case AnalyzingFilter.None: {
        const isChecklistEmpty = !expandedStatus || expandedStatus.length === 0;

        tempD3ModelMode = isChecklistEmpty ? 'standard' : 'transparent';

        units.forEach((unit) => {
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

        break;
      }
      case AnalyzingFilter.Rent: {
        let maxRent: number | undefined;
        let minRent: number | undefined;

        units.forEach((unit) => {
          if (unit.marketRent) {
            if (maxRent === undefined || unit.marketRent > maxRent) {
              maxRent = unit.marketRent;
            }

            if (minRent === undefined || unit.marketRent < minRent) {
              minRent = unit.marketRent;
            }

            return;
          }

          if (unit.actualRent) {
            if (maxRent === undefined || unit.actualRent > maxRent) {
              maxRent = unit.actualRent;
            }

            if (minRent === undefined || unit.actualRent < minRent) {
              minRent = unit.actualRent;
            }
          }
        });

        units.forEach((unit) => {
          if (!unit.meshId) {
            return;
          }

          tempMap.set(unit.meshId, unit);

          if (unit.marketRent === null && unit.actualRent === null) {
            tempMeshMaterialMap[unit.meshId] = materials.regular;
          }

          if (minRent === undefined || maxRent === undefined) {
            return;
          }

          if (maxRent === minRent) {
            tempMeshMaterialMap[unit.meshId] = materials.greenColor;
          }

          if (unit.marketRent) {
            tempMeshMaterialMap[unit.meshId] = getMaterialBetweenRedToGreen(
              (unit.marketRent - minRent) / (maxRent - minRent)
            );
          } else if (unit.actualRent) {
            tempMeshMaterialMap[unit.meshId] = getMaterialBetweenRedToGreen(
              (unit.actualRent - minRent) / (maxRent - minRent)
            );
          }
        });

        break;
      }
      case AnalyzingFilter.RentBySQFT: {
        let maxRentBySQFT: number | undefined;
        let minRentBySQFT: number | undefined;

        units.forEach((unit) => {
          if (unit.marketRent && unit.sqft) {
            if (
              maxRentBySQFT === undefined ||
              unit.marketRent / unit.sqft > maxRentBySQFT
            ) {
              maxRentBySQFT = unit.marketRent / unit.sqft;
            }

            if (
              minRentBySQFT === undefined ||
              unit.marketRent / unit.sqft < minRentBySQFT
            ) {
              minRentBySQFT = unit.marketRent / unit.sqft;
            }

            return;
          }

          if (unit.actualRent && unit.sqft) {
            if (
              maxRentBySQFT === undefined ||
              unit.actualRent / unit.sqft > maxRentBySQFT
            ) {
              maxRentBySQFT = unit.actualRent / unit.sqft;
            }

            if (
              minRentBySQFT === undefined ||
              unit.actualRent / unit.sqft < minRentBySQFT
            ) {
              minRentBySQFT = unit.actualRent / unit.sqft;
            }
          }
        });

        units.forEach((unit) => {
          if (!unit.meshId) {
            return;
          }

          tempMap.set(unit.meshId, unit);

          if (unit.marketRent === null && unit.actualRent === null) {
            tempMeshMaterialMap[unit.meshId] = materials.regular;
          }

          if (minRentBySQFT === undefined || maxRentBySQFT === undefined) {
            return;
          }

          if (maxRentBySQFT === minRentBySQFT) {
            tempMeshMaterialMap[unit.meshId] = materials.greenColor;
          }

          if (unit.marketRent && unit.sqft) {
            tempMeshMaterialMap[unit.meshId] = getMaterialBetweenRedToGreen(
              (unit.marketRent / unit.sqft - minRentBySQFT) /
                (maxRentBySQFT - minRentBySQFT)
            );
          } else if (unit.actualRent && unit.sqft) {
            tempMeshMaterialMap[unit.meshId] = getMaterialBetweenRedToGreen(
              (unit.actualRent / unit.sqft - minRentBySQFT) /
                (maxRentBySQFT - minRentBySQFT)
            );
          }
        });

        break;
      }
      default: {
        break;
      }
    }

    return {
      meshIdsMap: tempMap,
      meshMaterialMap: tempMeshMaterialMap,
      d3ModelMode: tempD3ModelMode,
    };
  }, [analyzingFilter, units, expandedStatus, subStatus]);

  useEffect(() => {
    if (!hoveredMeshId) {
      return () => {};
    }

    const unit = meshIdsMap.get(hoveredMeshId);

    if (!unit) {
      return () => {};
    }

    const timer = setTimeout(() => {
      setAnchor({
        position: {
          top: cursorPosition.current.y,
          left: cursorPosition.current.x,
        },
        unit,
      });
    }, 500);

    return () => {
      if (timer) {
        clearTimeout(timer);
      }
    };
  }, [hoveredMeshId, meshIdsMap, onSelectUnit]);

  const selectedMeshIds = useMemo(() => {
    const tempMap = new Map<string, boolean>();

    selectedUnitIds.forEach((unitId) => {
      tempMap.set(unitId, true);
    });

    return units
      .filter((unit) => tempMap.get(unit.id))
      .map((unit) => unit.meshId)
      .filter((item) => item) as string[];
  }, [units, selectedUnitIds]);

  const handleContextMenu = (meshId: string | null) => () => {
    if (!meshId) {
      return;
    }

    const unit = meshIdsMap.get(meshId);

    if (!unit) {
      return;
    }

    onSelectUnit(unit.id);
  };

  const handleClose = () => {
    setAnchor(null);
  };

  const handleHoveredMeshId = useCallback(
    (meshId: string | null) => {
      if (meshId && meshId.includes('apt_')) {
        if (!meshId.includes('window')) {
          setHoveredMeshId(meshId);
        }

        const unit = meshIdsMap.get(meshId);

        if (unit) {
          onHoverUnit(unit.id);
        } else {
          onHoverUnit(null);
        }
      } else {
        setHoveredMeshId(null);
        onHoverUnit(null);
      }
    },
    [meshIdsMap, onHoverUnit]
  );

  return (
    <Stack
      justifyContent="flex-start"
      alignItems="center"
      className="h-full w-full"
    >
      {building.modelPath !== null && (
        <Suspense fallback={<Loader title="Rendering 3D..." center />}>
          <Canvas onClick={handleContextMenu(hoveredMeshId)} ref={d3ModelRef}>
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
              minDistance={(building['3dData'].cameraConf.distance || 0) * 0.8}
              maxDistance={building['3dData'].cameraConf.distance || 0}
              enablePan={false}
              minPolarAngle={building['3dData'].cameraConf.polarAngle || 0}
              maxPolarAngle={
                (building['3dData'].cameraConf.polarAngle || 0) * 1.2
              }
            />
            <Environment preset="forest" />
            {/* <ambientLight intensity={0.5} /> */}
            <directionalLight intensity={0.7} position={[-10, 10, 15]} />
            <directionalLight intensity={0.7} position={[10, -10, -15]} />
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[100, 100]} />
              <meshStandardMaterial color={0x333333} />
            </mesh>
            <GradientTexture
              attach="background"
              stops={[0, 0.6, 1]}
              colors={['#090909', '#2e2e2e', '#dddddd']}
              size={500}
            />
          </Canvas>
        </Suspense>
      )}
      <Popover
        open={Boolean(anchor)}
        anchorReference="anchorPosition"
        anchorPosition={anchor?.position}
        slotProps={{
          paper: {
            className: 'bg-black',
          },
        }}
      >
        <ClickAwayListener onClickAway={handleClose}>
          <Stack
            gap="24px"
            className="border-4 border-primary bg-[#0B0B0B] p-32"
          >
            <IconButton
              className="absolute right-16 top-16"
              onClick={() => onSelectUnit(anchor!.unit.id)}
            >
              <AppIcon
                name="navArrowRight"
                className="h-50 w-50 rounded-full border-[2px] border-primary text-primary"
              />
            </IconButton>

            <Stack
              gap="24px"
              direction="row"
              alignItems="center"
              justifyContent="space-between"
            >
              <Stack gap="8px" className="flex-1">
                <Typography variant="h1" className="text-stone-200">
                  Unit {anchor?.unit.name || anchor?.unit.id}
                </Typography>
                <Typography variant="caption" className="text-stone-200">
                  {`${anchor?.unit.numBedrooms || 0} bed | ${
                    anchor?.unit.numBathrooms || 0
                  } bath`}
                </Typography>
                <Typography
                  variant="caption"
                  className="font-bold text-primary"
                >
                  $ {anchor?.unit.marketRent || anchor?.unit.actualRent || 0}
                </Typography>
              </Stack>

              <Divider
                orientation="vertical"
                variant="middle"
                flexItem
                className="border-stone-200/20"
              />

              <Stack gap="8px" className="flex-1">
                <Stack direction="row" gap="8px" alignItems="center">
                  <div className="h-8 w-8 rounded-full bg-primary" />
                  <Typography variant="caption" className="text-stone-200">
                    Schedule Inspection
                  </Typography>
                </Stack>
                <Stack direction="row" gap="8px" alignItems="center">
                  <div className="h-8 w-8 rounded-full bg-primary" />
                  <Typography variant="caption" className="text-stone-200">
                    Prepare documents
                  </Typography>
                </Stack>
                <Stack direction="row" gap="8px" alignItems="center">
                  <div className="h-8 w-8 rounded-full bg-primary" />
                  <Typography variant="caption" className="text-stone-200">
                    Plan inspection
                  </Typography>
                </Stack>
              </Stack>
            </Stack>
          </Stack>
        </ClickAwayListener>
      </Popover>
    </Stack>
  );
}
