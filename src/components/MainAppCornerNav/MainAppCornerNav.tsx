import { useState } from 'react';
import { Modal, Tooltip } from '@mui/material';

import MainAppCornerNavItem from './MainAppCornerNavItem';
import { NewProjectForm } from '../NewProjectForm';

const MainAppCornerNav = () => {
  const [openModal, setOpenModal] = useState(false);
  const handleClickAddNewBuilding = () => {
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
  };

  return (
    <div className="relative -mt-50 ml-20 h-full w-full pl-20">
      <Modal open={openModal} onClose={handleCloseModal}>
        <div>
          <NewProjectForm onClose={handleCloseModal} />
        </div>
      </Modal>
      <Tooltip
        placement="top"
        className="z-[2000]"
        title="The ability to modify the unit checklist is coming soon!"
      >
        <div className="absolute left-10 top-0">
          <MainAppCornerNavItem icon="checklist" title="Checklist" />
        </div>
      </Tooltip>

      <Tooltip
        placement="top"
        className="z-[2000]"
        title="The ability to add a project is coming soon!"
      >
        <div className="absolute right-20 top-5">
          <MainAppCornerNavItem icon="project" title="Project" isBig />
        </div>
      </Tooltip>

      <div className="absolute bottom-20 left-32 hidden shrink-0 flex-col items-center text-waterloo">
        <button
          className="flex h-[55px] w-[55px] cursor-pointer flex-col
          items-center justify-center rounded-full border-[3px] border-tuna bg-mirage text-[40px]"
          onClick={handleClickAddNewBuilding}
          type="button"
        >
          +
        </button>
        <span className="text-[10px]">Add New</span>
      </div>

      <div className="absolute bottom-20 right-10">
        <MainAppCornerNavItem icon="team" title="Team" />
      </div>
    </div>
  );
};

export default MainAppCornerNav;
