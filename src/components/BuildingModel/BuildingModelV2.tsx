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
const hoveredColor = new THREE.MeshStandardMaterial({ color: '#6bd1d1' });
const selectionColor = new THREE.MeshStandardMaterial({ color: '#A7C7E7' });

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

const transList = {
  [LeaseLifecycle.NOTICE]: 0,
  [LeaseLifecycle.INSPECT]: 1,
  [LeaseLifecycle.TURNOVER]: 2,
  [LeaseLifecycle.LEASE]: 3,
  [LeaseLifecycle.DONE]: undefined,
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

        if (!isChecklistEmpty && !isChecklistIncludeDone) {
          oMesh.material = expandedStatus.includes(stateMapItem)
            ? colorList[stateMapItem as keyof typeof colorList]
            : regularTrans;
        } else {
          oMesh.material =
            colorList[stateMapItem as keyof typeof colorList] || regular;
        }

        if (selectionApartment.includes(o.name)) {
          if (!isChecklistEmpty && !isChecklistIncludeDone) {
            oMesh.material = expandedStatus.includes(stateMapItem)
              ? selectionColor
              : regularTrans;
          } else {
            oMesh.material = selectionColor;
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
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        setHovered?.(event.object.name as string);
      }}
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      onPointerOut={(event: any) => {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call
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

  const { showAlert } = useAlert();
  const { selectionApartment, setSelectionApartment } =
    useContext(AppContextProvider);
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
      if (event.metaKey) {
        if (selectionApartment.includes(item)) {
          setSelectionApartment(
            selectionApartment.filter((selection) => selection !== item)
          );
        } else {
          setSelectionApartment([...selectionApartment, item]);
        }
      }
    };
  return (
    building.modelPath !== null && (
      <Canvas onClick={handleContextMenu(hovered)}>
        <Model
          url={building.modelPath}
          setHovered={setHovered}
          hovered={hovered}
        />
        <OrbitControls
          // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
          target={building.cameraConf?.target}
          // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
          minDistance={building.cameraConf?.distance || undefined}
          // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
          maxDistance={building.cameraConf?.distance || undefined}
          enablePan={false}
          // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
          minPolarAngle={building.cameraConf?.polarAngle || undefined}
          // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
          maxPolarAngle={building.cameraConf?.polarAngle || undefined}
        />
        <Environment preset="sunset" />
      </Canvas>
    )
  );
}
