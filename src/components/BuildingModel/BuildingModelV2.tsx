import {
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import * as THREE from 'three';

import { Canvas, useLoader } from '@react-three/fiber';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { Environment, OrbitControls } from '@react-three/drei';
import { meshMap } from '@/shared/data/firebase/fakeApartmentData';

import { useAlert } from '@/contexts/Alert/AlertContext';

import { Building } from '@/shared/interfaces/Project';
import { AppContextProvider } from '@/shared/context/AppContextProvider';
import { LeaseLifecycle } from '@/shared/enums';
import { Menu, MenuItem, PopoverPosition } from '@mui/material';

interface ModelProps {
  url: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
  hovered?: string | null;
  setHovered?: (item: string | null) => void;
}

const regular = new THREE.MeshStandardMaterial({ color: 'lightgray' });
const inspect = new THREE.MeshStandardMaterial({ color: '#B52B76' });
const construct = new THREE.MeshStandardMaterial({ color: '#B09838' });
const lease = new THREE.MeshStandardMaterial({ color: '#71DC6D' });

const hoveredColor = new THREE.MeshStandardMaterial({ color: '#95f5f5' });

const selectionColor = new THREE.MeshStandardMaterial({ color: '#A7C7E7' });

const selectedRegular = new THREE.MeshStandardMaterial({ color: '#e3e3e3' });
const selectedInspect = new THREE.MeshStandardMaterial({ color: '#f70288' });
const selectedConstruct = new THREE.MeshStandardMaterial({ color: '#ad8d0a' });
const selectedLease = new THREE.MeshStandardMaterial({ color: '#16f50f' });

const regularTrans = new THREE.MeshStandardMaterial({
  color: 'lightgray',
  transparent: true,
  opacity: 0.2,
});
const hoveredColorTrans = new THREE.MeshStandardMaterial({
  color: '#6bd1d1',
  transparent: true,
  opacity: 0.8,
});

const colorList = {
  0: regular,
  1: inspect,
  2: construct,
  3: lease,
};
const colorListSelected = {
  0: selectedRegular,
  1: selectedInspect,
  2: selectedConstruct,
  3: selectedLease,
};

const transList = {
  [LeaseLifecycle.NOTICE]: 0,
  [LeaseLifecycle.INSPECT]: 1,
  [LeaseLifecycle.TURNOVER]: 2,
  [LeaseLifecycle.LEASE]: 3,
  [LeaseLifecycle.DONE]: 4,
};

export const Model = ({ url, hovered, setHovered, ...props }: ModelProps) => {
  const { apartmentData, checklist, selectionApartment } =
    useContext(AppContextProvider);
  const object = useLoader(GLTFLoader, url || './green_house.glb');
  const modelRef = useRef();

  useLayoutEffect(() => {
    const stateMap: { [key: string]: number | undefined } = {};

    apartmentData.forEach((apt) => {
      stateMap[apt.name] = apt.state;
    });

    const isChecklistEmpty = checklist.state.expandedStatus.length === 0;
    const isChecklistIncludeDone = checklist.state.expandedStatus.find(
      (item) => item === LeaseLifecycle.DONE
    );
    const expandedStatus = checklist.state.expandedStatus.map(
      (item) => transList[item]
    );

    object.scene.traverse((o) => {
      const oMesh = o as THREE.Mesh;
      const nameMesh = o.name as keyof typeof meshMap;

      if (nameMesh === hovered) {
        oMesh.material =
          isChecklistEmpty || isChecklistIncludeDone
            ? hoveredColor
            : hoveredColorTrans;
        return;
      }

      if (meshMap[nameMesh] in stateMap) {
        const stateMapItem =
          stateMap[meshMap[nameMesh] as keyof typeof stateMap];

        if (!isChecklistEmpty && !isChecklistIncludeDone && stateMapItem) {
          oMesh.material = expandedStatus.includes(stateMapItem)
            ? colorList[stateMapItem as keyof typeof colorList]
            : regularTrans;
        } else {
          oMesh.material =
            colorList[stateMapItem as keyof typeof colorList] || regular;
        }

        if (selectionApartment.includes(o.name)) {
          if (!isChecklistEmpty && !isChecklistIncludeDone && stateMapItem) {
            oMesh.material = expandedStatus.includes(stateMapItem)
              ? selectionColor
              : regularTrans;
          } else {
            oMesh.material =
              colorListSelected[
                stateMapItem as keyof typeof colorListSelected
              ] || selectionColor;
          }
        }
      } else if (!isChecklistEmpty && !isChecklistIncludeDone) {
        oMesh.material = regularTrans;
      } else {
        oMesh.material = regular;
      }
    });
  }, [apartmentData, hovered, selectionApartment, checklist, object.scene]);

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : 'auto';
  }, [hovered]);

  return (
    <primitive
      ref={modelRef}
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      onPointerOver={(event: any) => {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
        event.stopPropagation();
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        if (!meshMap[event.object.name as keyof typeof meshMap]) return;
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument
        setHovered?.(event.object.name);
      }}
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      onPointerOut={(event: any) => {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
        event.stopPropagation();
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        if (!meshMap[event.object.name as keyof typeof meshMap]) return;
        setHovered?.(null);
      }}
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      onClick={(event: any) => {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        if (!meshMap[event.object.name as keyof typeof meshMap]) return;
        // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
        event.stopPropagation();
      }}
      // eslint-disable-next-line react/no-unknown-property
      object={object.scene}
      {...props}
    />
  );
};

type BuildingModelProps = {
  building: Building;
};

export default function BuildingModel({ building }: BuildingModelProps) {
  const [hovered, setHovered] = useState<string | null>(null);
  const [menuPosition, setMenuPosition] = useState<PopoverPosition | undefined>(
    undefined
  );
  const [itemContext, setItemContext] = useState<string | null>(null);
  const { showAlert } = useAlert();
  const {
    selectionApartment,
    setSelectionApartment,
    setApartmentData,
    updateApartmentsDB,
  } = useContext(AppContextProvider);
  useEffect(() => {
    if (!building.modelPath) {
      showAlert('Not exists building model', 'error');
    }
  }, [building.modelPath, showAlert]);

  const handleContextMenu =
    (item: string | null) =>
    (event: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
      if (!item) {
        return;
      }
      setItemContext(item);
      if (event.metaKey) {
        if (selectionApartment.includes(item)) {
          setSelectionApartment(
            selectionApartment.filter((selection) => selection !== item)
          );
        } else {
          setSelectionApartment([...selectionApartment, item]);
        }
      }

      setMenuPosition({
        top: event.clientY,
        left: event.clientX,
      });
    };

  const handleClose = () => {
    setMenuPosition(undefined);
    setItemContext(null);
  };

  const handleClickItem = (e: string) => {
    const state = transList[e as keyof typeof transList];
    setApartmentData((old) => {
      const updatedApartment = old.map((apartment) =>
        apartment.name.replace(' ', '_').toLocaleLowerCase() ===
        (itemContext || '')
          ? { ...apartment, state }
          : apartment
      );
      updateApartmentsDB(updatedApartment);
      return updatedApartment;
    });
    handleClose();
  };

  return (
    <>
      {building.modelPath !== null && (
        <Canvas onClick={handleContextMenu(hovered)}>
          <Model
            url={building.modelPath}
            setHovered={setHovered}
            hovered={hovered}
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
        {Object.keys(LeaseLifecycle).map((item) => (
          <MenuItem onClick={() => handleClickItem(item)} key={item}>
            {item}
          </MenuItem>
        ))}
        {/* <MenuItem onClick={handleClose}>Very good apartment</MenuItem> */}
        {/* Add more menu items here */}
      </Menu>
    </>
  );
}
