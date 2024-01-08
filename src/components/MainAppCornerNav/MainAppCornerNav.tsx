import MainAppCornerNavItem from './MainAppCornerNavItem';

const MainAppCornerNav = () => {
  return (
    <div className="relative -mt-50 ml-20 h-full w-full pl-20">
      <div className="absolute left-10 top-0">
        <MainAppCornerNavItem icon="checklist" title="Checklist" />
      </div>

      <div className="absolute right-20 top-5">
        <MainAppCornerNavItem icon="project" title="Project" isBig />
      </div>

      <div className="absolute bottom-20 left-32 flex shrink-0 flex-col items-center text-waterloo">
        <div
          className="flex h-[55px] w-[55px] cursor-pointer flex-col items-center
          justify-center rounded-full border-[3px] border-tuna bg-mirage text-[40px]"
        >
          +
        </div>

        <span className="text-[10px]">Add New</span>
      </div>

      <div className="absolute bottom-20 right-10">
        <MainAppCornerNavItem icon="team" title="Team" />
      </div>
    </div>
  );
};

export default MainAppCornerNav;
