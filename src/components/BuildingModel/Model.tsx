import { useEffect, useState, useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';

import { useLoader } from '@react-three/fiber';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { EffectComposer, Outline } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import { LeaseLifecycle } from '@/shared/enums';

interface ModelProps {
  url: string;
  meshMap?: Record<string, LeaseLifecycle>;
  hoveredMeshId?: string | null;
  setHoveredMeshId?: (item: string | null) => void;
  selectedMeshIds?: string[];
  expandedStatus?: LeaseLifecycle[];
}

const regular = new THREE.MeshStandardMaterial({ color: 'lightgray' });
const inspect = new THREE.MeshStandardMaterial({ color: '#B52B76' });
const construct = new THREE.MeshStandardMaterial({ color: '#B09838' });
const lease = new THREE.MeshStandardMaterial({ color: '#71DC6D' });

const hoveredColor = new THREE.MeshStandardMaterial({ color: '#95f5f5' });

// const selectionColor = new THREE.MeshStandardMaterial({ color: '#A7C7E7' });

// const selectedRegular = new THREE.MeshStandardMaterial({ color: '#e3e3e3' });
// const selectedInspect = new THREE.MeshStandardMaterial({ color: '#f70288' });
// const selectedConstruct = new THREE.MeshStandardMaterial({ color: '#ad8d0a' });
// const selectedLease = new THREE.MeshStandardMaterial({ color: '#16f50f' });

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
// const colorListSelected = {
//   0: selectedRegular,
//   1: selectedInspect,
//   2: selectedConstruct,
//   3: selectedLease,
// };

export const transList = {
  [LeaseLifecycle.NOTICE]: 0,
  [LeaseLifecycle.INSPECT]: 1,
  [LeaseLifecycle.TURNOVER]: 2,
  [LeaseLifecycle.LEASE]: 3,
  [LeaseLifecycle.DONE]: 4,
};

export const Model = ({
  url,
  meshMap,
  hoveredMeshId,
  setHoveredMeshId,
  selectedMeshIds,
  expandedStatus,
}: ModelProps) => {
  const object = useLoader(GLTFLoader, url || './green_house.glb');

  const modelRef = useRef(null);

  const [selections, setSelections] = useState<THREE.Mesh[]>([]);

  useLayoutEffect(() => {
    const isChecklistEmpty = !expandedStatus || expandedStatus.length === 0;
    const isChecklistIncludeDone =
      expandedStatus &&
      expandedStatus.find((item) => item === LeaseLifecycle.DONE);

    const expandedStatusList = expandedStatus
      ? expandedStatus.map((item) => transList[item])
      : [];

    const selectedMeshIdsMap = new Map<string, boolean>();

    selectedMeshIds?.forEach((meshId) => selectedMeshIdsMap.set(meshId, true));

    const tempSelection: THREE.Mesh[] = [];

    object.scene.traverse((o) => {
      const oMesh = o as THREE.Mesh;
      const meshId = o.name;

      if (meshId === hoveredMeshId) {
        oMesh.material =
          isChecklistEmpty || isChecklistIncludeDone
            ? hoveredColor
            : hoveredColorTrans;
        return;
      }

      if (meshMap && meshId in meshMap) {
        const stateMapItem = transList[meshMap[meshId]];

        if (!isChecklistEmpty && !isChecklistIncludeDone && stateMapItem) {
          oMesh.material = expandedStatusList.includes(stateMapItem)
            ? colorList[stateMapItem as keyof typeof colorList]
            : regularTrans;
        } else {
          oMesh.material =
            colorList[stateMapItem as keyof typeof colorList] || regular;
        }

        if (selectedMeshIdsMap.get(meshId)) {
          // if (!isChecklistEmpty && !isChecklistIncludeDone && stateMapItem) {
          //   oMesh.material = expandedStatusList.includes(stateMapItem)
          //     ? selectionColor
          //     : regularTrans;
          // } else {
          //   oMesh.material =
          //     colorListSelected[
          //       stateMapItem as keyof typeof colorListSelected
          //     ] || selectionColor;
          // }
          tempSelection.push(oMesh);
        }
      } else if (!isChecklistEmpty && !isChecklistIncludeDone) {
        oMesh.material = regularTrans;
      } else {
        oMesh.material = regular;
      }
    });

    setSelections(tempSelection);
  }, [expandedStatus, hoveredMeshId, meshMap, object.scene, selectedMeshIds]);

  useEffect(() => {
    document.body.style.cursor = hoveredMeshId ? 'pointer' : 'auto';
  }, [hoveredMeshId]);

  return (
    <>
      <primitive
        ref={modelRef}
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        onPointerOver={(event: { [key: string]: any }) => {
          // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
          // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument
          setHoveredMeshId?.(event.object.name);
        }}
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        onPointerOut={(event: any) => {
          // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
          event.stopPropagation();
          setHoveredMeshId?.(null);
        }}
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        onClick={(event: any) => {
          // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
          event.stopPropagation();
        }}
        // eslint-disable-next-line react/no-unknown-property
        object={object.scene}
      />
      <EffectComposer autoClear={false}>
        <Outline
          selection={selections}
          blendFunction={BlendFunction.SCREEN}
          edgeStrength={2}
          pulseSpeed={0.0}
          width={1000}
          visibleEdgeColor={0xffffff}
          hiddenEdgeColor={0xffffff}
        />
      </EffectComposer>
    </>
  );
};
