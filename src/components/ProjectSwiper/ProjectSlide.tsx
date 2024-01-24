import { useMemo } from 'react';

import { LeaseLifecycle } from '@/shared/enums';
import { Project } from '@/shared/interfaces/Project';

import BuildingInfo from './BuildingInfo';
import ProjectView from './ProjectView';
import ProjectDoughnutChart from './ProjectDoughnutChart';
import ProjectStatusList from './ProjectStatusList';

export const filterColors = {
  [LeaseLifecycle.NOTICE]: '#D9D9D9',
  [LeaseLifecycle.INSPECT]: '#CD3185',
  [LeaseLifecycle.TURNOVER]: '#F8BE1C',
  [LeaseLifecycle.LEASE]: '#71DC6D',
  [LeaseLifecycle.DONE]: '#D9D9D9',
};

type ProjectSlideProps = {
  isMoving?: boolean;
  scrollLeft: number;
  scrollRight: number;
  project: Project;
  filter?: LeaseLifecycle;
};

const ProjectSlide = ({
  filter,
  project,
  isMoving,
  scrollLeft,
  scrollRight,
}: ProjectSlideProps) => {
  const unitsStatisticData = useMemo(() => {
    const types: Record<string, { type: string; points: number }> = {};

    const statuses = [
      LeaseLifecycle.NOTICE,
      LeaseLifecycle.INSPECT,
      LeaseLifecycle.TURNOVER,
      LeaseLifecycle.LEASE,
      LeaseLifecycle.DONE,
    ];

    if (filter) {
      project.buildings[0].units
        .filter((item) => item.currentState === filter)
        .forEach((item) => {
          const prev = types[item.type || ''];

          if (prev) {
            prev.points += 1;
          } else {
            types[item.type || ''] = {
              type: item.type || '',
              points: 1,
            };
          }
        });

      return Object.values(types).map((item) => ({
        label: `${item.type} type`,
        type: `${item.type}`,
        points: item.points,
        color: filterColors[filter],
      }));
    }

    return statuses.map((subStatus) => ({
      label: `${subStatus}`,
      type: '',
      points: project.buildings[0].units.filter(
        (item) => item.currentState === subStatus
      ).length,
      color: filterColors[subStatus],
    }));
  }, [filter, project.buildings]);

  console.log(unitsStatisticData);

  return (
    <ProjectView
      projectId={project.id}
      buildingId={
        project.buildings.length === 1 ? project.buildings[0].id : null
      }
      filter={filter}
      coverImagePath={project.coverImagePath}
      name={project.name}
      address={project.address}
      detailInfo={
        <BuildingInfo
          type={project.buildings[0].type}
          units={project.buildings[0].units.length}
          yearBuilt={project.buildings[0].yearBuilt}
          avgSFUnits={1046}
          buildings={project.buildings.length}
          floors={project.buildings[0].floors}
        />
      }
      circleChartComponent={
        <ProjectDoughnutChart
          label="Units"
          totalPoints={project.buildings[0].units.length}
          data={unitsStatisticData}
          className="h-[45px] w-[45px]"
        />
      }
      statusList={
        <ProjectStatusList
          totalPoints={project.buildings[0].units.length}
          statuses={unitsStatisticData}
        />
      }
      isMoving={isMoving}
      scrollLeft={scrollLeft}
      scrollRight={scrollRight}
    />
  );
};

export default ProjectSlide;
