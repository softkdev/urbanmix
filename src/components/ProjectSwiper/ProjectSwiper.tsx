import Swiper from '@/components/shared/Swiper/Swiper';

import { LeaseLifecycle } from '@/shared/enums';

import ProjectSlide, { filterColors } from './ProjectSlide';

import { generateMockProjects } from './mockData';

const mockProjectData = generateMockProjects(20);

function hexToRgb(hex: string) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null;
}

type ProjectSwiperProps = {
  filter?: LeaseLifecycle;
};

const ProjectSwiper = ({ filter }: ProjectSwiperProps) => {
  const borderClasses = filter ? 'rounded-[30px] border-[7px] p-20' : '';
  const rgb = filter ? hexToRgb(filterColors[filter]) : null;
  const borderColor = rgb
    ? `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.4)`
    : 'transparent';

  return (
    <Swiper
      slideWidth={317}
      className={`${borderClasses} relative`}
      style={{ borderColor }}
    >
      {mockProjectData.map((project) => (
        <ProjectSlide key={project.id} project={project} filter={filter} />
      ))}
      {filter ? (
        <div
          className="absolute left-1/2 top-[-20px] h-[560px] w-[calc(100%+40px)] -translate-x-1/2  opacity-30"
          style={{ borderColor: filterColors[filter] }}
        />
      ) : null}
    </Swiper>
  );
};

export default ProjectSwiper;
