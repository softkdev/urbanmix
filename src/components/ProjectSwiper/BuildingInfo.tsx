import { Typography } from '@mui/material';

type BuildingInfoProps = {
  type: string;
  units: number;
  yearBuilt: number;
  avgSFUnits: number;
  buildings: number;
  floors: number;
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
    <div className="flex flex-row gap-x-24 gap-y-8 items-center flex-wrap">
      {data.map((item) => (
        <div
          key={item.label}
          className="w-[125px] flex flex-row justify-between items-center"
        >
          <Typography variant="captionMedium" className="text-white">
            {item.label}:
          </Typography>

          <Typography variant="captionMedium" className="text-white">
            {item.value}
          </Typography>
        </div>
      ))}
    </div>
  );
};

export default BuildingInfo;
