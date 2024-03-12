import {
  useEffect,
  useState,
  useLayoutEffect,
  useRef,
  forwardRef,
  useImperativeHandle,
  PointerEvent,
  useCallback,
} from 'react';
import * as THREE from 'three';

import { Intersection, ThreeEvent, useLoader } from '@react-three/fiber';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { EffectComposer, Outline } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';

import { materials } from './materials';

export type D3ModelHandle = {
  getMeshById(meshId: string): THREE.Mesh | null;
};

interface D3ModelProps {
  url: string;
  meshMaterialMap?: Record<string, THREE.Material>;
  hoveredMeshId?: string | null;
  setHoveredMeshId?: (item: string | null) => void;
  selectedMeshIds?: string[];
  outlineColor?: {
    visible: number;
    hidden: number;
    strength: number;
  };
  mode: 'standard' | 'transparent' | 'hardTransparent';
}

export const D3Model = forwardRef<D3ModelHandle, D3ModelProps>(
  (
    {
      url,
      meshMaterialMap,
      hoveredMeshId,
      setHoveredMeshId,
      selectedMeshIds,
      outlineColor,
      mode,
    },
    ref
  ) => {
    const object = useLoader(GLTFLoader, url || '');
    const modelRef = useRef(null);

    const [selections, setSelections] = useState<THREE.Mesh[]>([]);

    useImperativeHandle(
      ref,
      () => {
        return {
          getMeshById(meshId: string): THREE.Mesh | null {
            let mesh: THREE.Mesh | null = null;

            object.scene.traverse((o) => {
              const oMesh = o as THREE.Mesh;
              if (o.name === meshId) {
                mesh = oMesh;
              }
            });

            return mesh;
          },
        };
      },
      [object.scene]
    );

    useLayoutEffect(() => {
      const selectedMeshIdsMap = new Map<string, boolean>();

      selectedMeshIds?.forEach((meshId) =>
        selectedMeshIdsMap.set(meshId, true)
      );

      const tempSelection: THREE.Mesh[] = [];

      object.scene.traverse((o) => {
        const oMesh = o as THREE.Mesh;
        const meshId = o.name;

        if (meshId === hoveredMeshId) {
          oMesh.material =
            mode === 'standard'
              ? materials.hoveredColor
              : materials.hoveredColorTrans;
          return;
        }

        if (meshMaterialMap && meshId in meshMaterialMap) {
          oMesh.material = meshMaterialMap[meshId];
        } else if (meshId.includes('window')) {
          oMesh.material = materials.windowTrans;
        } else if (mode === 'transparent') {
          oMesh.material = materials.regularTrans;
        } else if (mode === 'hardTransparent') {
          oMesh.material = materials.hardTrans;
        } else {
          oMesh.material = materials.regular;
        }

        if (selectedMeshIdsMap.get(meshId)) {
          tempSelection.push(oMesh);
        }
      });

      setSelections(tempSelection);
    }, [hoveredMeshId, meshMaterialMap, mode, object.scene, selectedMeshIds]);

    useEffect(() => {
      document.body.style.cursor = hoveredMeshId ? 'pointer' : 'auto';
    }, [hoveredMeshId]);

    const getSearchResult = useCallback(
      (objectItem: THREE.Object3D<THREE.Object3DEventMap> | undefined) => {
        if (objectItem) {
          setHoveredMeshId?.(objectItem.name);
        } else {
          setHoveredMeshId?.(null);
        }
      },
      [setHoveredMeshId]
    );
    return (
      <>
        <primitive
          ref={modelRef}
          onPointerMove={(event: ThreeEvent<PointerEvent>) => {
            const layer = event.intersections;
            if (layer.length === 1) {
              getSearchResult(layer[0].object);
            } else if (layer.length > 1) {
              const foundedObject = layer.reduce<Intersection | undefined>(
                (prev, current) => {
                  if (prev) {
                    return prev.distance < current.distance ? prev : current;
                  }
                  return current;
                },
                undefined
              );
              getSearchResult(foundedObject?.object);
            }
          }}
          onPointerOut={(event: ThreeEvent<PointerEvent>) => {
            event.stopPropagation();
            setHoveredMeshId?.(null);
          }}
          onClick={(event: ThreeEvent<MouseEvent>) => {
            event.stopPropagation();
          }}
          // eslint-disable-next-line react/no-unknown-property
          object={object.scene}
        />
        <EffectComposer autoClear={false}>
          <Outline
            selection={selections}
            blendFunction={BlendFunction.SCREEN}
            edgeStrength={outlineColor?.strength || 2}
            pulseSpeed={0.0}
            width={1000}
            visibleEdgeColor={outlineColor?.visible || 0xffffff}
            hiddenEdgeColor={outlineColor?.hidden || 0xffffff}
          />
        </EffectComposer>
      </>
    );
  }
);
