import { CameraConfig } from '@/shared/interfaces/Project';

/**
 * Sample 3D model configuration
 * This model URL is from the existing fakeProjectData.ts
 * You can replace it with your own GLB/GLTF model
 */
export const SAMPLE_3D_MODEL_URL =
  'https://firebasestorage.googleapis.com/v0/b/urbanmix-bruno-app.appspot.com/o/projects%2F004bb518-66fc-4a38-a102-6e82ff4e6a1b%2F1%2Fmodel%2F2023-12-27-09-47-78390930_green_house%20(1).glb?alt=media&token=20b30d34-72b4-4aba-891c-fffecbbdde56';

/**
 * Default camera configuration for buildings
 * Adjust these values based on your 3D model
 */
export const DEFAULT_CAMERA_CONFIG: CameraConfig = {
  target: [0, 5, 0],
  distance: 30,
  polarAngle: Math.PI / 3, // 60 degrees
};

/**
 * Alternative camera configurations for different building types
 */
export const CAMERA_CONFIGS: Record<string, CameraConfig> = {
  default: DEFAULT_CAMERA_CONFIG,
  residential: {
    target: [0, 5, 0],
    distance: 35,
    polarAngle: Math.PI / 3,
  },
  commercial: {
    target: [0, 10, 0],
    distance: 50,
    polarAngle: Math.PI / 4,
  },
  industrial: {
    target: [0, 15, 0],
    distance: 60,
    polarAngle: Math.PI / 5,
  },
};

/**
 * Get camera config for a building type
 */
export function getCameraConfigForBuildingType(
  type: 'Residential' | 'Commercial' | 'Industrial' = 'Residential'
): CameraConfig {
  return CAMERA_CONFIGS[type.toLowerCase()] || DEFAULT_CAMERA_CONFIG;
}

