import Swiper from '@/components/shared/Swiper/Swiper';

import ProjectSlide, { filterColors } from './ProjectSlide';

import { generateMockProjects, UnitStatus } from './mockData';

const mockProjectData = generateMockProjects(100);

console.log(mockProjectData);

type ProjectSwiperProps = {
  filter?: UnitStatus;
};

const ProjectSwiper = ({ filter }: ProjectSwiperProps) => {
  return (
    <Swiper slideWidth={317} className="relative">
      {filter ? (
        <div
          className="absolute left-1/2 h-[560px] w-[calc(100%+40px)] -translate-x-1/2 rounded-[30px] border-[7px] opacity-30"
          style={{ borderColor: filterColors[filter] }}
        />
      ) : null}
      {mockProjectData.map((project) => (
        <ProjectSlide key={project.id} project={project} filter={filter} />
      ))}
    </Swiper>
  );
};

export default ProjectSwiper;
