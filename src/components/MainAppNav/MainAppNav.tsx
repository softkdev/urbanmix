import { Link, Typography } from '@mui/material';
import { useLocation } from 'react-router-dom';

import AppIcon from '@/components/shared/AppIcon/AppIcon';

// we will use this project Id for every building for temporarily
export const tempProjectId = '0dd5bb39-688f-4cb4-9473-942f9de0b1c1';
export const tempProjectIdForUnit = 'ef9f96d6-7e5d-4b85-858a-fd24ae316c82';
// export const tempProjectId = '52cc2ce5-cf5c-4daa-8f3b-fc256a6da001';
// export const tempProjectIdForUnit = '117bb681-cf45-4be6-a708-a9471d1439cf';
export const tempUnitId = 'unitId_1';

const MainAppNav = () => {
  const items = [
    { title: 'Portfolio', link: '/portfolio' },
    { title: 'Project', link: '/project' },
    {
      title: 'Unit',
      link: `/projects/${tempProjectIdForUnit}/1/units/${tempUnitId}`,
    },
  ];

  const location = useLocation();

  return (
    <div className="flex items-center rounded-full bg-black px-50 py-5">
      <AppIcon name="loop" className="mr-40" />

      <div className="flex items-center gap-40">
        {...items.map((i) => (
          <Link
            key={i.link}
            href={i.link}
            className="font-poppins no-underline"
          >
            <Typography
              variant="body2"
              color={location.pathname.includes(i.link) ? 'white' : 'gray'}
              fontWeight={
                location.pathname.includes(i.link) ? 'bold' : undefined
              }
            >
              {i.title}
            </Typography>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default MainAppNav;
