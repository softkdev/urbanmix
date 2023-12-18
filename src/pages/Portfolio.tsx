import ProjectSwiper from '@/components/ProjectSwiper/ProjectSwiper';
import { UnitStatus } from '@/components/ProjectSwiper/mockData';

const Portfolio = () => {
  return (
    <div className="flex h-full w-full items-center justify-center border-red-500">
      <div className="w-[80%]">
        <ProjectSwiper filter={UnitStatus.TURNOVER} />
      </div>
    </div>
  );
};

export default Portfolio;
