import MainAppCornerNavItem from './MainAppCornerNavItem';

const MainAppCornerNav = () => {
  return (
    <div className="relative w-full h-full pl-20 -mt-50 ml-20">
      <div className="absolute left-10 top-0">
        <MainAppCornerNavItem icon="checklist" title="Checklist" />
      </div>

      <div className="absolute right-20 top-5">
        <MainAppCornerNavItem icon="project" title="Project" isBig />
      </div>

      <div className="absolute bottom-20 left-32 flex flex-col items-center shrink-0 text-waterloo">
        <div
          className="flex flex-col items-center justify-center w-[55px] h-[55px]
          border-[3px] border-tuna bg-mirage rounded-full text-[40px] cursor-pointer"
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
