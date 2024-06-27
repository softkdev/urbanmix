import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useThree, useLoader, useFrame } from '@react-three/fiber';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { materials } from './materials';

interface D3ModelCaptureProps {
  url: string;
  meshMaterialMap?: Record<string, THREE.Material>;
  mode: 'standard' | 'transparent' | 'hardTransparent';
  onCapture: (imageSrc: string) => void;
}

const D3ModelCapture: React.FC<D3ModelCaptureProps> = ({
  url,
  meshMaterialMap,
  mode,
  onCapture,
}) => {
  const { scene, camera, gl } = useThree();
  const object = useLoader(GLTFLoader, url || '');
  const hasRendered = useRef(false);

  useEffect(() => {
    object.scene.traverse((o) => {
      const oMesh = o as THREE.Mesh;
      const meshId = o.name;

      if (meshMaterialMap && meshId in meshMaterialMap) {
        oMesh.material = meshMaterialMap[meshId] || materials.regular;
        if (!meshMaterialMap[meshId]) {
          console.log(meshId);
        }
      } else if (meshId.includes('window')) {
        oMesh.material = materials.windowTrans;
      } else if (mode === 'transparent') {
        oMesh.material = materials.regularTrans;
      } else if (mode === 'hardTransparent') {
        oMesh.material = materials.hardTrans;
      } else {
        oMesh.material = materials.regular;
      }
    });

    scene.add(object.scene);

    return () => {
      scene.remove(object.scene);
    };
  }, [scene, camera, object, meshMaterialMap, mode]);

  useFrame(() => {
    if (!hasRendered.current) {
      gl.render(scene, camera);
      const capturedImage = gl.domElement.toDataURL('image/png');
      onCapture(capturedImage);
      hasRendered.current = true;
      gl.dispose();
    }
  });

  return null;
};

export default D3ModelCapture;
