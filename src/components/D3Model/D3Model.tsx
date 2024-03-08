import {
  useEffect,
  useState,
  useLayoutEffect,
  useRef,
  forwardRef,
  useImperativeHandle,
} from 'react';
import * as THREE from 'three';

import { useLoader } from '@react-three/fiber';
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

        if (meshId.includes('window')) {
          oMesh.material = materials.windowTrans;
        } else if (meshMaterialMap && meshId in meshMaterialMap) {
          oMesh.material = meshMaterialMap[meshId];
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
