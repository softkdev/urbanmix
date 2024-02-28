export interface SearchMixTypeItem {
  id: string;
  project: string;
  projectId: string;
  building: string;
  buildingId: number;
  unit: string;
  unitId: string;
  br: number;
  baths: number;
  sqft: number;
  leaseEndDate: string | null;
  marketRent: number | null;
  stage: string;
}
