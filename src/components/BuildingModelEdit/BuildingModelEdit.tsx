import {
  useCallback,
  useState,
  useMemo,
  useRef,
  useLayoutEffect,
  SyntheticEvent,
  useEffect,
  MouseEvent,
} from 'react';
import {
  Stack,
  Button,
  Typography,
  Tab,
  Tabs,
  TableContainer,
  Table,
  Paper,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Popover,
  Menu,
  PopoverPosition,
} from '@mui/material';
import * as THREE from 'three';
import { Canvas, useLoader } from '@react-three/fiber';
import { Environment, OrbitControls, Sphere } from '@react-three/drei';
import { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

import { isFile } from '@/helpers/common';

import { Building, Unit } from '@/shared/interfaces/Project';
import { useAlert } from '@/contexts/Alert/AlertContext';

import { Model } from '../BuildingModel/Model';
import ModelParameters from '../BuildingModel/ModelParamers';
import { UnitIdForm } from './UnitIdForm';
import { IdAutocomplete } from './IdAutocomplete';

const redColor = new THREE.MeshStandardMaterial({ color: '#f87171' });

export type Parameters = {
  file: string | File;
  target: [number, number, number];
  distance: number;
  polarAngle: number;
  units: Unit[];
};

type BuildingModelEditProps = {
  building: Building;
  onChangeParameters(parameters: Parameters): void;
};

export default function BuildingModelEdit({
  building,
  onChangeParameters,
}: BuildingModelEditProps) {
  const { showAlert } = useAlert();
  const object = useLoader(GLTFLoader, building.modelPath || '');

  const [tabValue, setTabValue] = useState<'camera' | 'unit'>('camera');
  const [initialized, setInitialized] = useState<boolean>(false);
  const [popoverParameters, setPopoverParameters] = useState<{
    anchorEl: HTMLElement;
    unit: Unit;
    kind: 'unitId' | 'meshId';
  } | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [menuPosition, setMenuPosition] = useState<PopoverPosition | undefined>(
    undefined
  );
  const [selectedMeshId, setSelectedMeshId] = useState<string | null>(null);

  const [parameters, setParameters] = useState<
    Omit<Parameters, 'file'> & { file: string | File | null }
  >({
    file: building.modelPath || null,
    distance: building['3dData'].cameraConf.distance,
    polarAngle: building['3dData'].cameraConf.polarAngle,
    target: building['3dData'].cameraConf.target,
    units: building.units,
  });

  const orbitRef = useRef<OrbitControlsImpl>(null);
  const meshIdsRef = useRef<string[]>([]);
  const meshIdsMapRef = useRef<Record<string, string | null | undefined>>({});
  const unitIdsMapRef = useRef<Record<string, string | null | undefined>>({});

  const modelUrl = useMemo(() => {
    if (!parameters.file) {
      return null;
    }

    if (isFile(parameters.file)) {
      return URL.createObjectURL(parameters.file);
    }

    return parameters.file;
  }, [parameters.file]);

  useEffect(() => {
    const tempMeshIdsMap: Record<string, string | null> = {};
    const tempUnitIdsMap: Record<string, string | null> = {};

    building.units.forEach((unit) => {
      tempUnitIdsMap[unit.id] = unit.meshId;

      if (unit.meshId) {
        tempMeshIdsMap[unit.meshId] = unit.id;
      }
    });

    meshIdsMapRef.current = tempMeshIdsMap;
    unitIdsMapRef.current = tempUnitIdsMap;
  }, [building]);

  const alignModel = useCallback(
    (cameraConfig: {
      target: [number, number, number];
      distance: number;
      polarAngle: number;
    }) => {
      if (orbitRef.current) {
        const cameraPosition = orbitRef.current.object.position;
        const target = {
          x: cameraConfig.target[0],
          y: cameraConfig.target[1],
          z: cameraConfig.target[2],
        };

        const deltaX = cameraPosition.x - target.x;
        const deltaY = cameraPosition.y - target.y;
        const deltaZ = cameraPosition.z - target.z;

        const d = cameraConfig.distance;
        const distance = orbitRef.current.getDistance();

        const newPosition = {
          x: target.x + (d / distance) * deltaX,
          y: target.y + (d / distance) * deltaY,
          z: target.z + (d / distance) * deltaZ,
        };

        orbitRef.current.object.position.set(
          newPosition.x,
          newPosition.y,
          newPosition.z
        );

        orbitRef.current.setPolarAngle(cameraConfig.polarAngle);

        setTimeout(() => {
          setInitialized(true);
        }, 2000);
      }
    },
    []
  );

  useEffect(() => {
    if (!building.modelPath) {
      showAlert('Not exists building model', 'error');
    }
  }, [building.modelPath, showAlert]);

  useEffect(() => {
    if (object) {
      meshIdsRef.current = [];
      object.scene.traverse((o) => meshIdsRef.current.push(o.name));
    }
  }, [object]);

  useLayoutEffect(() => {
    setTimeout(() => {
      alignModel(building['3dData'].cameraConf);
    }, 500);
  }, [alignModel, building]);

  const handleChangeTarget = useCallback(
    (target: [number, number, number]) =>
      setParameters((_prev) => ({
        ..._prev,
        target,
      })),
    []
  );

  const handleChangeFile = useCallback(
    (file: File) =>
      setParameters((_prev) => ({
        ..._prev,
        file,
      })),
    []
  );

  const handleChangeOrbit = useCallback(
    (controls: OrbitControlsImpl) => {
      if (!initialized) {
        return;
      }

      if (tabValue === 'unit') {
        return;
      }

      const polarAngle = controls.getPolarAngle();
      const tempTarget = controls.target;
      const distance = controls.getDistance();

      setParameters((prev) => ({
        ...prev,
        distance,
        polarAngle,
        target: [tempTarget.x, tempTarget.y, tempTarget.z],
      }));
    },
    [initialized, tabValue]
  );

  const handleSave = () => {
    if (!parameters.file) {
      showAlert('Please select model', 'error');

      return;
    }

    onChangeParameters(parameters as Parameters);
  };

  const handleInit = () => {
    setParameters({
      file: building.modelPath || null,
      distance: building['3dData'].cameraConf.distance,
      polarAngle: building['3dData'].cameraConf.polarAngle,
      target: building['3dData'].cameraConf.target,
      units: building.units,
    });
  };

  const handleChange = useCallback(
    (_event: SyntheticEvent, newValue: 'camera' | 'unit') => {
      setTabValue(newValue);

      if (newValue === 'camera') {
        setInitialized(false);
        setTimeout(() => {
          alignModel({
            target: parameters.target,
            distance: parameters.distance,
            polarAngle: parameters.polarAngle,
          });
        }, 500);
      }
    },
    [alignModel, parameters.distance, parameters.polarAngle, parameters.target]
  );

  const handleClickCell = (
    anchorEl: HTMLElement,
    unit: Unit,
    kind: 'unitId' | 'meshId'
  ) => {
    setPopoverParameters({
      anchorEl,
      unit,
      kind,
    });
  };

  const handleClosePopover = () => {
    setPopoverParameters(null);
  };

  const handleContextMenu =
    (item: string | null) => (event: MouseEvent<HTMLDivElement>) => {
      if (!item) {
        return;
      }
      setSelectedMeshId(item);

      setMenuPosition({
        top: event.clientY,
        left: event.clientX,
      });
    };

  const handleCloseMenu = () => {
    setMenuPosition(undefined);
    setSelectedMeshId(null);
  };

  const handleChangeUnitId = (changedUnitId: string) => {
    if (!popoverParameters) {
      return;
    }

    const exists = parameters.units.find((unit) => unit.id === changedUnitId);

    if (exists) {
      showAlert('There is same unit Id!', 'error');
      return;
    }

    const meshId = unitIdsMapRef.current[popoverParameters.unit.id];

    unitIdsMapRef.current[changedUnitId] = meshId;

    if (meshId) {
      meshIdsMapRef.current[meshId] = changedUnitId;
    }

    delete unitIdsMapRef.current[popoverParameters.unit.id];

    const updatedUnits = parameters.units.map((unit) => {
      if (unit.id === popoverParameters.unit.id) {
        return {
          ...unit,
          id: changedUnitId,
        };
      }

      return unit;
    });

    setParameters({
      ...parameters,
      units: updatedUnits,
    });

    handleClosePopover();
  };

  const handleChangeMeshId = (changedMeshId: string | null) => {
    setHovered(changedMeshId);

    if (!popoverParameters) {
      return;
    }

    const associatedUnitId = changedMeshId
      ? meshIdsMapRef.current[changedMeshId]
      : null;
    const associatedMeshId = associatedUnitId
      ? unitIdsMapRef.current[associatedUnitId]
      : null;

    if (associatedUnitId && associatedUnitId !== popoverParameters.unit.id) {
      if (
        // eslint-disable-next-line no-alert
        !window.confirm(
          `${changedMeshId} used in Unit(${associatedUnitId}, Are you sure to change?`
        )
      ) {
        return;
      }
    }

    unitIdsMapRef.current[popoverParameters.unit.id] = changedMeshId;

    if (associatedUnitId) {
      unitIdsMapRef.current[associatedUnitId] = null;
    }

    if (changedMeshId) {
      meshIdsMapRef.current[changedMeshId] = popoverParameters.unit.id;
    }

    if (associatedMeshId) {
      meshIdsMapRef.current[associatedMeshId] = null;
    }

    const updatedUnits = parameters.units.map((unit) => {
      if (unit.id === popoverParameters.unit.id) {
        return {
          ...unit,
          meshId: changedMeshId,
        };
      }

      if (associatedUnitId && associatedUnitId !== popoverParameters.unit.id) {
        return {
          ...unit,
          meshId: null,
        };
      }

      return unit;
    });

    setParameters({
      ...parameters,
      units: updatedUnits,
    });

    handleClosePopover();
  };

  const handleAssignUnitId = (unitId: string | null) => {
    if (!selectedMeshId) {
      return;
    }

    const associatedUnitId = meshIdsMapRef.current[selectedMeshId];
    const associatedMeshId = unitId ? unitIdsMapRef.current[unitId] : null;

    if (associatedMeshId && associatedMeshId !== selectedMeshId) {
      if (
        // eslint-disable-next-line no-alert
        !window.confirm(
          `${unitId} associated with Mesh(${associatedMeshId}, Are you sure to change?`
        )
      ) {
        return;
      }
    }

    if (unitId) {
      unitIdsMapRef.current[unitId] = selectedMeshId;
    }

    if (associatedUnitId) {
      unitIdsMapRef.current[associatedUnitId] = null;
    }

    if (associatedMeshId) {
      meshIdsMapRef.current[associatedMeshId] = null;
    }

    meshIdsMapRef.current[selectedMeshId] = unitId;

    const updatedUnits = parameters.units.map((unit) => {
      if (unit.id === unitId) {
        return {
          ...unit,
          meshId: selectedMeshId,
        };
      }

      if (associatedUnitId && unit.id === associatedUnitId) {
        return {
          ...unit,
          meshId: null,
        };
      }

      return unit;
    });

    setParameters({
      ...parameters,
      units: updatedUnits,
    });

    handleCloseMenu();
  };

  const open = Boolean(popoverParameters);

  const modelParametersCom =
    tabValue === 'camera' ? (
      <ModelParameters
        file={parameters.file}
        target={parameters.target}
        distance={parameters.distance}
        polarAngle={parameters.polarAngle}
        onChangeTarget={handleChangeTarget}
        onChangeFile={handleChangeFile}
      />
    ) : null;

  const unitTableCom =
    tabValue === 'unit' ? (
      <TableContainer
        component={Paper}
        sx={{ maxHeight: 440, background: 'transparent' }}
      >
        <Table stickyHeader sx={{ minWidth: 500 }}>
          <TableHead>
            <TableRow>
              <TableCell>Unit ID</TableCell>
              <TableCell>Mesh ID</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {parameters.units.map((unit) => (
              <TableRow
                key={unit.id}
                sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
              >
                <TableCell
                  onClick={(e) =>
                    handleClickCell(e.currentTarget, unit, 'unitId')
                  }
                >
                  {unit.id}
                </TableCell>
                <TableCell
                  onClick={(e) =>
                    handleClickCell(e.currentTarget, unit, 'meshId')
                  }
                >
                  {unit.meshId || 'Not selected'}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    ) : null;

  const unitIdFormCom =
    popoverParameters && popoverParameters.kind === 'unitId' ? (
      <UnitIdForm
        unitId={popoverParameters.unit.id}
        onSave={handleChangeUnitId}
        onCancel={handleClosePopover}
      />
    ) : null;

  const meshIdAutocompleteCom =
    popoverParameters && popoverParameters.kind === 'meshId' ? (
      <IdAutocomplete
        id={popoverParameters.unit.meshId}
        ids={meshIdsRef.current}
        onSave={handleChangeMeshId}
        label="Mesh Id"
      />
    ) : null;

  const unitIdAutocompleteCom = (
    <IdAutocomplete
      id={selectedMeshId ? meshIdsMapRef.current[selectedMeshId] || null : null}
      ids={Object.keys(unitIdsMapRef.current)}
      onSave={handleAssignUnitId}
      label="Unit Id"
    />
  );

  return (
    <Stack
      justifyContent="space-between"
      direction="row"
      alignItems="flex-start"
      className="h-[600px] w-full px-[200px]"
      gap="30px"
    >
      <Stack gap="20px">
        <Stack sx={{ borderBottom: '1px solid #333' }}>
          <Tabs value={tabValue} onChange={handleChange}>
            <Tab
              label="Camera Setting"
              value="camera"
              sx={{ color: 'white' }}
            />
            <Tab label="Unit Names" value="unit" sx={{ color: 'white' }} />
          </Tabs>
        </Stack>

        <Stack>
          {modelParametersCom}
          {unitTableCom}
        </Stack>

        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          gap="16px"
        >
          <Button
            variant="contained"
            onClick={handleSave}
            color="secondary"
            className="min-w-[200px] rounded bg-[rgba(245,40,169,0.60)] px-5 py-3 text-base font-semibold leading-5 tracking-[.4px]"
            fullWidth
          >
            Save
          </Button>
          <Button
            variant="outlined"
            onClick={handleInit}
            color="secondary"
            className="min-w-[200px] rounded px-5 py-3 text-base font-semibold leading-5 tracking-[.4px]"
            fullWidth
          >
            Cancel
          </Button>
        </Stack>
      </Stack>
      {modelUrl !== null ? (
        tabValue === 'camera' ? (
          <Canvas
            key={1}
            style={{ visibility: initialized ? 'visible' : 'hidden' }}
          >
            <Model url={modelUrl} />
            <Sphere
              args={[1, 16, 16, 0, Math.PI * 2, 0, Math.PI * 2]}
              position={parameters.target}
              material={redColor}
            />
            <OrbitControls
              target={parameters.target}
              ref={orbitRef}
              onChange={(e) => {
                if (e) {
                  handleChangeOrbit(e.target as unknown as OrbitControlsImpl);
                }
              }}
            />
            <Environment preset="sunset" />
          </Canvas>
        ) : (
          <Canvas key={2} onClick={handleContextMenu(hovered)}>
            <Model url={modelUrl} hovered={hovered} setHovered={setHovered} />
            <Sphere
              args={[1, 16, 16, 0, Math.PI * 2, 0, Math.PI * 2]}
              position={parameters.target}
              material={redColor}
            />
            <OrbitControls
              target={parameters.target}
              minDistance={
                tabValue === 'unit' ? parameters.distance : undefined
              }
              maxDistance={
                tabValue === 'unit' ? parameters.distance : undefined
              }
              enablePan={false}
              minPolarAngle={
                tabValue === 'unit' ? parameters.polarAngle : undefined
              }
              maxPolarAngle={
                tabValue === 'unit' ? parameters.polarAngle : undefined
              }
              onChange={(e) => {
                if (e) {
                  handleChangeOrbit(e.target as unknown as OrbitControlsImpl);
                }
              }}
            />
            <Environment preset="sunset" />
          </Canvas>
        )
      ) : (
        <Typography variant="h1" className="text-red-500">
          There is no Model. Please upload a new model
        </Typography>
      )}

      <Menu
        open={Boolean(menuPosition)}
        onClose={handleCloseMenu}
        anchorReference="anchorPosition"
        anchorPosition={menuPosition}
        slotProps={{
          paper: {
            className: 'bg-black',
          },
        }}
      >
        {unitIdAutocompleteCom}
      </Menu>

      <Popover
        open={open}
        anchorEl={popoverParameters?.anchorEl}
        onClose={handleClosePopover}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
        slotProps={{
          paper: {
            className: 'p-[10px] bg-black',
          },
        }}
      >
        {unitIdFormCom}
        {meshIdAutocompleteCom}
      </Popover>
    </Stack>
  );
}
