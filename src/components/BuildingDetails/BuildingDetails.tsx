import { useMemo } from 'react';
import { Stack } from '@mui/material';

import { LeaseLifecycle } from '@/shared/enums';
import { Building } from '@/components/ProjectSwiper/mockData';

import BuildingDetailsHeader from './BuildingDetailsHeader';
import BuildingDetailsList from './BuildingDetailsList';

import { BuildingDetailsViewUnit } from './UnitDetails';

type BuildingDetailsProps = {
  variant: LeaseLifecycle;
  building: Building;
};

const BuildingDetails = ({ variant, building }: BuildingDetailsProps) => {
  const units: BuildingDetailsViewUnit[] = useMemo(() => {
    const date = new Date('2015-03-01');
    return building.units
      .filter((item) => item.status === variant)
      .map((item) => ({
        id: item.id,
        numBedrooms: item.numBedrooms,
        numBathrooms: item.numBathrooms,
        sqft: item.sqft,
        leaseEnd: `${(date.getMonth() + 1).toString().padStart(2, '0')}/${date
          .getDate()
          .toString()
          .padStart(2, '0')}/${date.getFullYear()}`,
        rent: 3200,
        status: Math.floor(Math.random() * 100),
      }));
  }, [variant, building]);

  return (
    <Stack gap="5px" className="relative min-w-[500px]">
      <BuildingDetailsHeader variant={variant} />
      <BuildingDetailsList variant={variant} units={units} />
    </Stack>
  );
};

export default BuildingDetails;
