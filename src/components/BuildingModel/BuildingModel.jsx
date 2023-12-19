/* eslint-disable */
import './styles.css';
import * as THREE from 'three';
import {useContext, useLayoutEffect, useRef, Suspense, useState, useEffect} from 'react';
import {Canvas, useLoader} from '@react-three/fiber';

import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { Environment, OrbitControls } from '@react-three/drei';

import { meshMap } from '@/shared/data/firebase/fakeApartmentData';
import { AppContextProvider } from '@/shared/context/AppContextProvider';
import {CircularProgress, Menu, MenuItem} from '@mui/material';

const regular = new THREE.MeshStandardMaterial({ color: 'lightgray' });
const inspect = new THREE.MeshStandardMaterial({ color: '#B52B76' });
const construct = new THREE.MeshStandardMaterial({ color: '#B09838' });
const lease = new THREE.MeshStandardMaterial({ color: '#54A455' });
const hoveredColor = new THREE.MeshStandardMaterial({ color: '#5495a4' });

const Model = (props) => {
  const { apartmentData, setApartmentData } = useContext(AppContextProvider);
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
        o.material = hoveredColor;
        return;
      }
      if (meshMap[o.name] in stateMap) {
        o.material =
          { 1: inspect, 2: construct, 3: lease }[stateMap[meshMap[o.name]]] ||
          regular;
      } else {
        o.material = regular;
      }
    });
  }, [apartmentData, hovered]);

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : 'auto'
  }, [hovered])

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
  const { apartmentData } = useContext(AppContextProvider);
  const [hovered, setHovered] = useState(null);
  const [menuPosition, setMenuPosition] = useState(null);
  const [itemContext, setItemContext] = useState(null);

  const handleContextMenu = (item) => (event) => {
    if (!item) return;
    setItemContext(item);
    event.preventDefault();
    setMenuPosition({
      top: event.clientY,
      left: event.clientX
    });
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
          <Model setHovered={setHovered} hovered={hovered}/>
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
