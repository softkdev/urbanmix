/* eslint-disable */
import './styles.css';
import * as THREE from 'three';
import {
  useContext,
  useLayoutEffect,
  useRef,
  Suspense,
  useState,
  useEffect,
} from 'react';
import { Canvas, useLoader } from '@react-three/fiber';

import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { Environment, OrbitControls } from '@react-three/drei';

import { meshMap } from '@/shared/data/firebase/fakeApartmentData';
import { AppContextProvider } from '@/shared/context/AppContextProvider';
import { CircularProgress, Menu, MenuItem } from '@mui/material';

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

const transList = {
  0: regular,
  1: inspect,
  2: construct,
  3: lease,
};

const Model = (props) => {
  const { apartmentData, setApartmentData, inspectMode, selectionApartment } =
    useContext(AppContextProvider);
  const { hovered, setHovered } = props;
  const object = useLoader(GLTFLoader, './green_house.glb');
  const modelRef = useRef();
  useLayoutEffect(() => {
    const stateMap = {};
    apartmentData.forEach((apt) => {
      stateMap[apt.name] = apt.state;
    });
    object.scene.traverse((o) => {
      if (o.name === hovered) {
        o.material =
          inspectMode !== undefined ? hoveredColorTrans : hoveredColor;
        return;
      }
      if (meshMap[o.name] in stateMap) {
        if (inspectMode !== undefined) {
          o.material =
            stateMap[meshMap[o.name]] === inspectMode
              ? transList[inspectMode]
              : regularTrans;
        } else {
          o.material = transList[stateMap[meshMap[o.name]]] || regular;
        }
        if (selectionApartment.includes(o.name)) {
          console.log('O:', {
            o,
            name: o.name,
            material: o.material,
            selectionApartment,
          });
          if (inspectMode !== undefined) {
            o.material =
              stateMap[meshMap[o.name]] === inspectMode
                ? selectionColor
                : regularTrans;
          } else {
            o.material = selectionColor;
          }
          // o.material = basic;
          // o.geometry = borderGeometry;
        }
      } else {
        if (inspectMode !== undefined) {
          o.material = regularTrans;
        } else {
          o.material = regular;
        }
      }
    });
  }, [apartmentData, hovered, inspectMode, selectionApartment]);

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : 'auto';
  }, [hovered]);

  return (
    <primitive
      ref={modelRef}
      onPointerOver={(e) => {
        e.stopPropagation();
        if (!meshMap[e.object.name]) return;
        setHovered(e.object.name);
        // setApartmentData((prev) =>
        //   prev.map((apt) => {
        //     if (apt.name === meshMap[e.object.name]) {
        //       return { ...apt, highlighted: true };
        //     }
        //     return apt;
        //   })
        // );
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        if (!meshMap[e.object.name]) return;
        setHovered(null);
        // setApartmentData((prev) =>
        //   prev.map((apt) => {
        //     if (apt.name === meshMap[e.object.name]) {
        //       return { ...apt, highlighted: false };
        //     }
        //     return apt;
        //   })
        // );
      }}
      onClick={(e) => {
        if (!meshMap[e.object.name]) return;
        e.stopPropagation();
      }}
      object={object.scene}
      {...props}
    />
  );
};

export default function BuildingModel() {
  const {
    apartmentData,
    selectionApartment,
    setSelectionApartment,
    inspectMode,
  } = useContext(AppContextProvider);
  const [hovered, setHovered] = useState(null);
  const [menuPosition, setMenuPosition] = useState(null);
  const [itemContext, setItemContext] = useState(null);

  const handleContextMenu = (item) => (event) => {
    if (!item) return;
    setItemContext(item);
    event.preventDefault();
    if (event.metaKey) {
      if (selectionApartment.includes(item)) {
        setSelectionApartment(
          selectionApartment.filter((selection) => selection !== item)
        );
      } else {
        setSelectionApartment([...selectionApartment, item]);
      }
    } else {
      setMenuPosition({
        top: event.clientY,
        left: event.clientX,
      });
    }
  };

  const handleClose = () => {
    setMenuPosition(null);
    setItemContext(null);
  };

  if (!apartmentData || apartmentData.length === 0) return <CircularProgress />;

  return (
    <div className="App" style={{ padding: '20px' }}>
      <Canvas onClick={handleContextMenu(hovered)}>
        <color attach="background" args={['#15151a']} />
        <Suspense fallback={null}>
          <Model setHovered={setHovered} hovered={hovered} />
          <OrbitControls
            target={[7, 13, 1]}
            minDistance={50}
            maxDistance={50}
            enablePan={false}
            minPolarAngle={Math.PI / 2.5}
            maxPolarAngle={Math.PI / 2.5}
          />
          <Environment preset="sunset" />
        </Suspense>
      </Canvas>
      <Menu
        open={Boolean(menuPosition)}
        onClose={handleClose}
        anchorReference="anchorPosition"
        anchorPosition={menuPosition}
      >
        <MenuItem onClick={handleClose}>{itemContext}</MenuItem>
        <MenuItem onClick={handleClose}>Very good apartment</MenuItem>
        {/* Add more menu items here */}
      </Menu>
    </div>
  );
}
