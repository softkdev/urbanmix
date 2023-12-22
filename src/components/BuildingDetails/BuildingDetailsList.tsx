import { Stack } from '@mui/material';

import { LeaseLifecycle } from '@/shared/enums';
import UnitDetails, { BuildingDetailsViewUnit } from './UnitDetails';

type BuildingDetailsListProps = {
  variant: LeaseLifecycle;
  units: BuildingDetailsViewUnit[];
};

const BuildingDetailsList = ({ variant, units }: BuildingDetailsListProps) => {
  return (
    <Stack gap="5px" className="ml-[200px]">
      {units.map((unit) => (
        <UnitDetails key={unit.id} variant={variant} unit={unit} />
      ))}
    </Stack>
  );
};

export default BuildingDetailsList;
