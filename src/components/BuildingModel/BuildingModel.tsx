import { useEffect, useState, useMemo, useCallback, Suspense } from 'react';
import { Link, useParams } from 'react-router-dom';
import * as THREE from 'three';

import { Canvas } from '@react-three/fiber';
import { Environment, OrbitControls } from '@react-three/drei';
import {
  Popover,
  PopoverPosition,
  Stack,
  Button,
  FormControl,
  Typography,
  Select,
  MenuItem,
} from '@mui/material';
import { SelectChangeEvent } from '@mui/material/Select';

import ArrowRightAltIcon from '@mui/icons-material/ArrowRightAlt';
import SaveAsOutlinedIcon from '@mui/icons-material/SaveAsOutlined';

import { useAlert } from '@/contexts/Alert/AlertContext';

import { Building, Unit } from '@/shared/interfaces/Project';
import { LeaseLifecycle, AnalyzingFilter } from '@/shared/enums';
import {
  SubStateType,
  subStateMap,
} from '@/components/LeaseLifecycleBar/config';
import { UnitStateForm } from '@/components/UnitStateForm/UnitStateForm';
import { Loader } from '@/components/Loader/Loader';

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
  units,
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
  const [analyzeFilter, setAnalyzeFilter] = useState<AnalyzingFilter>(
    AnalyzingFilter.None
  );

  const handleChangeAnalyzeFilter = (
    event: SelectChangeEvent<AnalyzingFilter>
  ) => {
    setAnalyzeFilter(event.target.value as AnalyzingFilter);
  };

  useEffect(() => {
    if (!building.modelPath) {
      showAlert('Not exists building model', 'error');
    }
  }, [building.modelPath, showAlert]);

  const { meshIdsMap, meshMaterialMap, d3ModelMode } = useMemo(() => {
    const tempMap = new Map<string, Unit>();
    const tempMeshMaterialMap: Record<string, THREE.Material> = {};

    let tempD3ModelMode: 'standard' | 'transparent' = 'standard';

    switch (analyzeFilter) {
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
  }, [analyzeFilter, units, expandedStatus, subStatus]);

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
      if (!meshId.includes('window')) {
        setHoveredMeshId(meshId);
      }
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
    <Stack
      justifyContent="flex-start"
      alignItems="center"
      className="h-full w-full"
    >
      <FormControl>
        <Typography variant="caption2" className="uppercase text-white">
          Analyze by
        </Typography>
        <Select
          variant="outlined"
          className="!bg-[rgba(255,255,255,0.2)] text-white"
          size="small"
          value={analyzeFilter}
          onChange={handleChangeAnalyzeFilter}
          MenuProps={{
            slotProps: {
              paper: {
                className: 'bg-black',
              },
            },
          }}
        >
          {Object.values(AnalyzingFilter).map((item) => (
            <MenuItem value={item} key={item} className="text-white">
              {item}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      {building.modelPath !== null && (
        <Suspense fallback={<Loader title="Rendering 3D..." center />}>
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
            <gridHelper
              // eslint-disable-next-line react/no-unknown-property
              args={[100, 100, 0xc1c1c1, 0x8d8d8d]}
            />
          </Canvas>
        </Suspense>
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
    </Stack>
  );
}
