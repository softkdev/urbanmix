import { ReactNode, useState, MouseEvent, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  Typography,
  Card,
  CardMedia,
  Popover,
  Stack,
  Fade,
} from '@mui/material';

import AppIcon from '@/components/shared/AppIcon/AppIcon';
import defaultBuildingCoverImage from '@/assets/images/default-building-cover-image.png';
import { LeaseLifecycle } from '@/shared/enums';

// we will use this project Id for every building for temporarily
const tempProjectId = '0dd5bb39-688f-4cb4-9473-942f9de0b1c1';
// const tempProjectId = '52cc2ce5-cf5c-4daa-8f3b-fc256a6da001';

function isScrolledIntoView(
  el: HTMLElement | null,
  scrollLeft: number,
  scrollRight: number
) {
  if (el === null) {
    return false;
  }

  const elemLeft = el.offsetLeft;
  const elemRight = el.offsetLeft + el.offsetWidth;

  if (scrollLeft > elemLeft) {
    return false;
  }

  if (scrollRight < elemRight) {
    return false;
  }

  return true;
}

type ProjectViewProps = {
  // eslint-disable-next-line react/no-unused-prop-types
  projectId: string;
  buildingId: string | null;
  filter?: LeaseLifecycle;
  coverImagePath: string | null;
  name: string;
  address: string;
  circleChartComponent: ReactNode;
  statusList: ReactNode;
  detailInfo?: ReactNode;
  isMoving?: boolean;
  scrollLeft: number;
  scrollRight: number;
};

const ProjectView = ({
  buildingId,
  filter,
  coverImagePath,
  name,
  address,
  circleChartComponent,
  statusList,
  detailInfo,
  isMoving,
  scrollLeft,
  scrollRight,
}: ProjectViewProps) => {
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [smView, setSmView] = useState(false);

  useEffect(() => {
    window.addEventListener('resize', () => {
      if (window.innerHeight < 1000) {
        setSmView(true);
      } else {
        setSmView(false);
      }
    });
  }, []);

  const handleClick = () => {
    if (buildingId) {
      navigate(`/projects/${tempProjectId}/${buildingId}`);
    } else {
      navigate(`/projects/${tempProjectId}`);
    }
  };

  const handlePopoverOpen = (event: MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handlePopoverClose = () => {
    setAnchorEl(null);
  };

  const open =
    isScrolledIntoView(anchorEl, scrollLeft, scrollRight) && !isMoving;
  const smViewClass = smView ? 'scale-75 -my-[52px] -mx-[36px]' : '';

  return (
    <Stack
      className={`w-[320px] cursor-pointer ${smViewClass}`}
      onMouseEnter={handlePopoverOpen}
      onMouseLeave={handlePopoverClose}
      onClick={handleClick}
    >
      {filter ? (
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="center"
          gap="32px"
          className="p-10"
        >
          <Stack direction="row" gap="5px" alignItems="center">
            <AppIcon name="vacancy" className="opacity-50" />
            <Typography
              variant="caption2"
              className="font-medium text-[#5C5B66]"
            >
              8 / 100 : 8 %
            </Typography>
          </Stack>
          <Stack direction="row" gap="5px" alignItems="center">
            <AppIcon name="net" className="opacity-50" />
            <Typography
              variant="caption2"
              className="font-medium text-[#5C5B66]"
            >
              5k / 5M : 1 %
            </Typography>
          </Stack>
        </Stack>
      ) : null}
      <Card
        className="group h-[480px] !rounded-none bg-neutral-900 p-20 hover:border-stroke"
        variant="outlined"
      >
        <Stack gap="20px">
          <CardMedia
            className="h-[247px] w-[277px]"
            image={coverImagePath || defaultBuildingCoverImage}
            title="Default cover"
          />
          <Stack
            gap="16px"
            justifyContent="space-between"
            alignItems="flex-start"
            direction="row"
            className="group-hover:flex-col-reverse group-hover:justify-start"
          >
            <Stack gap="8px" className="flex-wrap group-hover:flex-row">
              {statusList}
            </Stack>
            <Stack
              alignItems="end"
              gap="8px"
              className="group-hover:w-full group-hover:flex-row group-hover:items-start group-hover:justify-between"
            >
              <Stack
                alignItems="flex-end"
                className="max-w-[180px] group-hover:items-start"
              >
                <Typography
                  variant="h3"
                  className="text-end text-white group-hover:text-start"
                >
                  {name}
                </Typography>
                <Stack
                  direction="row"
                  alignItems="center"
                  className="group-hover:flex-row-reverse "
                >
                  <AppIcon name="mapPin" className="scale-75" />
                  <Typography
                    variant="captionMedium"
                    className="text-end text-white opacity-40 group-hover:text-start"
                  >
                    {address}
                  </Typography>
                </Stack>
              </Stack>
              {circleChartComponent}
            </Stack>
          </Stack>
        </Stack>
      </Card>
      <Popover
        className="pointer-events-none"
        open={open}
        anchorEl={anchorEl}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'center',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'center',
        }}
        onClose={handlePopoverClose}
        TransitionComponent={Fade}
        slotProps={{
          paper: {
            variant: 'outlined',
            elevation: undefined,
            className: `w-[320px] ${
              smView ? 'scale-75' : ''
            } bg-neutral-900 p-20 !border-stroke !rounded-b-[20px] -mt-[1px] !rounded-t-[0px]`,
          },
        }}
        disableRestoreFocus
      >
        {detailInfo}
      </Popover>
    </Stack>
  );
};

export default ProjectView;
