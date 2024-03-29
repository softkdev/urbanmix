import { useCallback, useState, useEffect } from 'react';

import Swiper from '@/components/shared/Swiper/Swiper';

import { useLoading } from '@/shared/context/UIContextProvider';
import { useAlert } from '@/contexts/Alert/AlertContext';

import { LeaseLifecycle } from '@/shared/enums';
import { Project } from '@/shared/interfaces/Project';
import { getProjects } from '@/shared/data/data_connector';
import { hexToRgb } from '@/helpers/common';

import ProjectSlide, { filterColors } from './ProjectSlide';

type ProjectSwiperProps = {
  filter?: LeaseLifecycle;
};
/**
 * @deprecated
 */
const ProjectSwiper = ({ filter }: ProjectSwiperProps) => {
  const { createLoading } = useLoading();
  const { showAlert } = useAlert();

  const [isMoving, setIsMoving] = useState(false);
  const [scroll, setScroll] = useState<{ left: number; right: number }>({
    left: 0,
    right: 0,
  });

  const [projects, setProjects] = useState<Project[]>([]);

  useEffect(() => {
    const loader = createLoading();

    loader.startLoading({ title: 'Loading Projects...' });

    getProjects().then((value) => {
      if (value && value.length > 0) {
        setProjects(value);
      } else {
        showAlert('Building not exists!', 'error');
      }

      loader.stopLoading();
    });
  }, [showAlert, createLoading]);

  const handleScroll = useCallback(
    (value: boolean, scrollLeft: number, scrollRight: number) => {
      setIsMoving(value);
      setScroll({
        left: scrollLeft,
        right: scrollRight,
      });
    },
    []
  );

  const borderClasses = filter ? 'rounded-[30px] border-[7px] p-20' : '';
  const rgb = filter ? hexToRgb(filterColors[filter]) : null;
  const borderColor = rgb
    ? `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.4)`
    : 'transparent';

  return (
    <Swiper
      slideWidth={317}
      slides={projects.length}
      className={`${borderClasses} relative`}
      onScroll={handleScroll}
      style={{ borderColor }}
    >
      {projects.map((project) => (
        <ProjectSlide
          key={project.id}
          project={project}
          filter={filter}
          isMoving={isMoving}
          scrollLeft={scroll.left}
          scrollRight={scroll.right}
        />
      ))}
    </Swiper>
  );
};

export default ProjectSwiper;
