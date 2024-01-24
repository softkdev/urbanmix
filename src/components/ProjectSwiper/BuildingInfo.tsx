import { Typography, Stack } from '@mui/material';

type BuildingInfoProps = {
  type: string;
  units: number;
  yearBuilt: number;
  avgSFUnits: number;
  buildings: number;
  floors: number | null;
};

const BuildingInfo = ({
  type,
  units,
  yearBuilt,
  avgSFUnits,
  buildings,
  floors,
}: BuildingInfoProps) => {
  const data = [
    { label: 'Type', value: type },
    { label: 'Units', value: units },
    { label: 'Year Built', value: yearBuilt },
    { label: 'Avg. SF/Unit', value: avgSFUnits },
    { label: 'Buildings', value: buildings },
    { label: 'Floors', value: floors },
  ];

  return (
    <Stack
      direction="row"
      alignItems="center"
      className="flex-wrap gap-x-24 gap-y-8"
    >
      {data
        .filter((item) => item.value)
        .map((item) => (
          <Stack
            key={item.label}
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            className="w-[125px]"
          >
            <Typography variant="captionMedium" className="text-white">
              {item.label}:
            </Typography>

            <Typography variant="captionMedium" className="text-white">
              {item.value}
            </Typography>
          </Stack>
        ))}
    </Stack>
  );
};

export default BuildingInfo;
