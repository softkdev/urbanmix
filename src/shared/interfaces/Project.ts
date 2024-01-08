import { LeaseLifecycle } from '@/shared/enums';

export type Unit = {
  id: string;
  line: string;
  floor: number;
  numBedrooms: number;
  numBathrooms: number;
  sqft: number;
  floorPlanPath: string | null;
  coverImagePath: string | null;
  modelPath: string | null;
  meshName: string;
  status: LeaseLifecycle;
  type: string;
};

export type CameraConfig = {
  target: [number, number, number];
  distance: number;
  polarAngle: number;
};

export type Building = {
  id: number;
  name: string;
  type: 'Residential' | 'Commercial' | 'Industrial';
  yearBuilt: number;
  coverImagePath: string | null;
  modelPath: string | null;
  cameraConf: CameraConfig | null;
  units: Unit[];
};

export type Project = {
  id: string;
  name: string;
  address: string;
  coverImagePath: string | null;
  buildings: Building[];
};
