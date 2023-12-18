import { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';

import { Typography } from '@mui/material';

import AppIcon from '@/components/shared/AppIcon/AppIcon';
import defaultBuildingCoverImage from '@/assets/images/default-building-cover-image.png';
import { UnitStatus } from './mockData';

type ProjectViewProps = {
  projectId: string;
  buildingId: string | null;
  filter?: UnitStatus;
  coverImagePath: string | null;
  name: string;
  address: string;
  circleChartComponent: ReactNode;
  statusList: ReactNode;
  detailInfo?: ReactNode;
};

const ProjectView = ({
  projectId,
  buildingId,
  filter,
  coverImagePath,
  name,
  address,
  circleChartComponent,
  statusList,
  detailInfo,
}: ProjectViewProps) => {
  const navigate = useNavigate();

  const handleClick = () => {
    if (buildingId) {
      navigate(`/projects/${projectId}/${buildingId}`);
    } else {
      navigate(`/projects/${projectId}`);
    }
  };

  return (
    <div
      className="border-b-none group relative top-[50px] h-[487px] w-[320px] flex-shrink-0 select-none  border border-transparent bg-neutral-900 hover:border-stroke"
      onClick={handleClick}
      onKeyDown={() => {}}
      role="button"
      tabIndex={0}
    >
      {filter ? (
        <div className="absolute flex w-full translate-y-[-100%] flex-row items-center justify-center gap-38 p-10">
          <div className="flex flex-row items-center ">
            <div className="opacity-50">
              <AppIcon name="vacancy" />
            </div>
            <Typography
              variant="caption2"
              className="font-medium text-[#5C5B66]"
            >
              8 / 100 : 8 %
            </Typography>
          </div>
          <div className="flex flex-row items-center ">
            <div className="opacity-50">
              <AppIcon name="net" />
            </div>
            <Typography
              variant="caption2"
              className="font-medium text-[#5C5B66]"
            >
              5k / 5M : 1 %
            </Typography>
          </div>
        </div>
      ) : null}
      <div className="box-content flex flex-col gap-16  p-20 transition-all ">
        <img
          className="h-[247px] w-[277px]"
          src={coverImagePath || defaultBuildingCoverImage}
          alt="Default cover"
          draggable={false}
        />
        <div className="flex flex-row items-start justify-between gap-16 group-hover:flex-col-reverse group-hover:justify-start">
          <div className="flex flex-col flex-wrap gap-8 group-hover:flex-row">
            {statusList}
          </div>
          <div className="flex flex-col items-end gap-8 group-hover:w-full group-hover:flex-row group-hover:items-start group-hover:justify-between">
            <div className="flex max-w-[180px] flex-col items-end justify-start group-hover:items-start">
              <Typography
                variant="h3"
                className="text-end text-white group-hover:text-start"
              >
                {name}
              </Typography>
              <div className="flex flex-row items-center justify-start group-hover:flex-row-reverse">
                <AppIcon name="mapPin" className="scale-75" />
                <Typography
                  variant="captionMedium"
                  className="text-white opacity-40"
                >
                  {address}
                </Typography>
              </div>
            </div>
            {circleChartComponent}
          </div>
        </div>
      </div>

      <div className="bg-red absolute bottom-0 left-[-1px] w-[320px] translate-y-[100%] overflow-hidden bg-neutral-900 p-20 opacity-0 transition-all duration-500 group-hover:block group-hover:rounded-b-[20px] group-hover:border group-hover:border-stroke group-hover:opacity-100">
        {detailInfo}
      </div>
    </div>
  );
};

export default ProjectView;
