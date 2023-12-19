import Swiper from '@/components/shared/Swiper/Swiper';

import { LeaseLifecycle } from '@/shared/enums';

import ProjectSlide, { filterColors } from './ProjectSlide';

import { generateMockProjects } from './mockData';

const mockProjectData = generateMockProjects(10);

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
    </Swiper>
  );
};

export default ProjectSwiper;
