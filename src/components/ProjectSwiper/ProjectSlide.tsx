import { useMemo } from 'react';

import { LeaseLifecycle } from '@/shared/enums';
import { Project } from '@/shared/interfaces/ProjectV2';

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
  const { unitsStatisticData, totalUnits } = useMemo(() => {
    const statuses = [
      LeaseLifecycle.NOTICE,
      LeaseLifecycle.INSPECT,
      LeaseLifecycle.TURNOVER,
      LeaseLifecycle.LEASE,
      LeaseLifecycle.DONE,
    ];

    const tempObj = project.buildings[0].unitSummary.unitCnt;
    const tempTotalUnits = Object.values(tempObj).reduce(
      (acc, obj) =>
        acc + Object.values(obj).reduce((acc1, item) => acc1 + item, 0),
      0
    );

    if (filter) {
      return {
        unitsStatisticData: Object.entries(tempObj[filter]).map(
          ([key, value]) => ({
            label: `${key} type`,
            type: `${key}`,
            points: value,
            color: filterColors[filter],
          })
        ),
        totalUnits: tempTotalUnits,
      };
    }

    return {
      unitsStatisticData: statuses.map((subStatus) => ({
        label: `${subStatus}`,
        type: '',
        points: Object.values(tempObj[subStatus]).reduce(
          (acc, item) => acc + item,
          0
        ),
        color: filterColors[subStatus],
      })),
      totalUnits: tempTotalUnits,
    };
  }, [filter, project.buildings]);

  return (
    <ProjectView
      projectId={project.id}
      buildingId={
        project.buildings.length === 1 ? project.buildings[0].id : null
      }
      filter={filter}
      coverImagePath={project.buildings[0].coverImagePath}
      name={project.name}
      address={project.address}
      detailInfo={
        <BuildingInfo
          type={project.buildings[0].type}
          units={totalUnits}
          yearBuilt={project.buildings[0].yearBuilt}
          avgSFUnits={1046}
          buildings={project.buildings.length}
          floors={project.buildings[0].floors}
        />
      }
      circleChartComponent={
        <ProjectDoughnutChart
          label="Units"
          totalPoints={totalUnits}
          data={unitsStatisticData}
          className="h-[45px] w-[45px]"
        />
      }
      statusList={
        <ProjectStatusList
          totalPoints={totalUnits}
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
