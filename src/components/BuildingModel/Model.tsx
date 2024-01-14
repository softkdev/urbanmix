import { useContext, useEffect, useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';

import { useLoader } from '@react-three/fiber';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

import { AppContextProvider } from '@/shared/context/AppContextProvider';
import { LeaseLifecycle } from '@/shared/enums';

interface ModelProps {
  url: string;
  [key: string]: unknown;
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

export const transList = {
  [LeaseLifecycle.NOTICE]: 0,
  [LeaseLifecycle.INSPECT]: 1,
  [LeaseLifecycle.TURNOVER]: 2,
  [LeaseLifecycle.LEASE]: 3,
  [LeaseLifecycle.DONE]: 4,
};

export const Model = ({ url, hovered, setHovered, ...props }: ModelProps) => {
  const { apartmentData, inspectMode, selectionApartment } =
    useContext(AppContextProvider);
  const object = useLoader(GLTFLoader, url || './green_house.glb');

  const modelRef = useRef();

  useLayoutEffect(() => {
    const stateMap: { [key: string]: number | undefined } = {};

    apartmentData.forEach((apt) => {
      stateMap[apt.name] = apt.state;
    });

    object.scene.traverse((o) => {
      const oMesh = o as THREE.Mesh;
      const nameMesh = o.name;

      if (nameMesh === hovered) {
        oMesh.material =
          inspectMode !== LeaseLifecycle.DONE
            ? hoveredColorTrans
            : hoveredColor;
        return;
      }

      if (nameMesh in stateMap) {
        const stateMapItem = stateMap[nameMesh];

        if (inspectMode !== LeaseLifecycle.DONE) {
          oMesh.material =
            stateMapItem === transList[inspectMode || LeaseLifecycle.DONE]
              ? colorList[
                  transList[
                    inspectMode || LeaseLifecycle.DONE
                  ] as keyof typeof colorList
                ]
              : regularTrans;
        } else {
          oMesh.material =
            colorList[stateMapItem as keyof typeof colorList] || regular;
        }

        if (selectionApartment.includes(o.name)) {
          if (inspectMode && inspectMode !== LeaseLifecycle.DONE) {
            oMesh.material =
              stateMapItem === transList[inspectMode]
                ? colorListSelected[
                    transList[inspectMode] as keyof typeof colorList
                  ]
                : regularTrans;
          } else {
            oMesh.material =
              colorListSelected[
                stateMapItem as keyof typeof colorListSelected
              ] || selectionColor;
          }
        }
      } else if (inspectMode !== LeaseLifecycle.DONE) {
        oMesh.material = regularTrans;
      } else {
        oMesh.material = regular;
      }
    });
  }, [apartmentData, hovered, inspectMode, object.scene, selectionApartment]);

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : 'auto';
  }, [hovered]);

  return (
    <primitive
      ref={modelRef}
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      onPointerOver={(event: { [key: string]: any }) => {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument
        setHovered?.(event.object.name);
      }}
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      onPointerOut={(event: any) => {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
        event.stopPropagation();
        setHovered?.(null);
      }}
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      onClick={(event: any) => {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
        event.stopPropagation();
      }}
      // eslint-disable-next-line react/no-unknown-property
      object={object.scene}
      {...props}
    />
  );
};
