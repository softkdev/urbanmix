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
import { LeaseLifecycle } from '@/shared/enums';

import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { Environment, OrbitControls } from '@react-three/drei';

import { meshMap } from '@/shared/data/firebase/fakeApartmentData';
import { AppContextProvider } from '@/shared/context/AppContextProvider';
import { CircularProgress, Menu, MenuItem } from '@mui/material';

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
          inspectMode !== LeaseLifecycle.DONE
            ? hoveredColorTrans
            : hoveredColor;
        return;
      }
      if (meshMap[o.name] in stateMap) {
        if (inspectMode !== LeaseLifecycle.DONE) {
          o.material =
            stateMap[meshMap[o.name]] === transList[inspectMode]
              ? colorList[transList[inspectMode]]
              : regularTrans;
        } else {
          o.material = colorList[stateMap[meshMap[o.name]]] || regular;
        }
        if (selectionApartment.includes(o.name)) {
          if (inspectMode !== LeaseLifecycle.DONE) {
            o.material =
              stateMap[meshMap[o.name]] === transList[inspectMode]
                ? colorListSelected[transList[inspectMode]]
                : regularTrans;
          } else {
            o.material = colorListSelected[stateMap[meshMap[o.name]]] || selectionColor;
          }
        }
      } else {
        if (inspectMode !== LeaseLifecycle.DONE) {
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
      onPointerOver={(event) => {
        event.stopPropagation();
        if (!meshMap[event.object.name]) return;
        setHovered(event.object.name);
      }}
      onPointerOut={(event) => {
        event.stopPropagation();
        if (!meshMap[event.object.name]) return;
        setHovered(null);
      }}
      onClick={(event) => {
        if (!meshMap[event.object.name]) return;
        event.stopPropagation();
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
    // if (event.metaKey) {
    if (selectionApartment.includes(item)) {
      setSelectionApartment(
        selectionApartment.filter((selection) => selection !== item)
      );
    } else {
      setSelectionApartment([...selectionApartment, item]);
    }
    // } else {
    // setMenuPosition({
    //   top: event.clientY,
    //   left: event.clientX,
    // });
    // }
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
