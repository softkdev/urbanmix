import * as THREE from 'three';

const regular = new THREE.MeshStandardMaterial({
  color: 'lightgray',
  metalness: 0, // Set metalness to 0 for a non-metallic look
  roughness: 0.8, // Set roughness to a high value for a matte appearance
});
const inspect = new THREE.MeshStandardMaterial({
  color: '#fd7294',
  metalness: 0,
  roughness: 0.8,
});

const construct = new THREE.MeshStandardMaterial({
  color: '#f2aa6e',
  metalness: 0,
  roughness: 0.8,
});

const lease = new THREE.MeshStandardMaterial({
  color: '#8ed1cb',
  metalness: 0,
  roughness: 0.8,
});

const hoveredColor = new THREE.MeshStandardMaterial({
  color: '#95f5f5',
  metalness: 0,
  roughness: 0.8,
});

const selectionColor = new THREE.MeshStandardMaterial({
  color: '#A7C7E7',
  metalness: 0,
  roughness: 0.8,
});

const selectedRegular = new THREE.MeshStandardMaterial({
  color: '#e3e3e3',
  metalness: 0,
  roughness: 0.8,
});

const selectedInspect = new THREE.MeshStandardMaterial({
  color: '#f8819e',
  metalness: 0,
  roughness: 0.8,
});

const selectedConstruct = new THREE.MeshStandardMaterial({
  color: '#eaae7b',
  metalness: 0,
  roughness: 0.8,
});

const selectedLease = new THREE.MeshStandardMaterial({
  color: '#9bd3ce',
  metalness: 0,
  roughness: 0.8,
});

const regularTrans = new THREE.MeshStandardMaterial({
  color: 'lightgray',
  transparent: true,
  opacity: 0.1,
  metalness: 0,
  roughness: 0.8,
});

const windowTrans = new THREE.MeshStandardMaterial({
  color: 'lightgray',
  transparent: true,
  opacity: 0.7,
  metalness: 0,
  roughness: 0.8,
});

const hardTrans = new THREE.MeshStandardMaterial({
  color: 'lightgray',
  transparent: true,
  opacity: 0,
  metalness: 0,
  roughness: 0.8,
});

const hoveredColorTrans = new THREE.MeshStandardMaterial({
  color: '#6bd1d1',
  transparent: true,
  opacity: 0.5,
  metalness: 0,
  roughness: 0.8,
});

const redColor = new THREE.MeshStandardMaterial({
  color: '#ff7272',
  metalness: 0,
  roughness: 0.8,
});

const greenColor = new THREE.MeshStandardMaterial({
  color: '#00ffc4',
  metalness: 0,
  roughness: 0.8,
});

function hslToHex(h: number, s: number, l: number) {
  l /= 100;
  const a = (s * Math.min(l, 1 - l)) / 100;
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, '0'); // convert to Hex and prefix "0" if needed
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

export function getMaterialBetweenRedToGreen(
  rate: number
): THREE.MeshStandardMaterial {
  const hue = 120 * rate;
  const sat = 50;
  const lightness = 50;

  return new THREE.MeshStandardMaterial({
    color: hslToHex(hue, sat, lightness),
    metalness: 0,
    roughness: 0.8,
  });
}

export const materials = {
  regular,
  inspect,
  construct,
  lease,
  hoveredColor,
  regularTrans,
  windowTrans,
  hoveredColorTrans,
  selectionColor,
  selectedInspect,
  selectedConstruct,
  selectedLease,
  selectedRegular,
  redColor,
  greenColor,
  hardTrans,
};
