import { useContext, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { Link, Typography } from '@mui/material';

import { AppContextProvider } from '@/shared/context/AppContextProvider';

import AppIcon from '@/components/shared/AppIcon/AppIcon';
import GlobalSearchBar from '@/components/GlobalSearchBar/GlobalSearchBar';

const MainAppNav = () => {
  const { lastSelectedProjectPage, lastSelectedUnitPage } =
    useContext(AppContextProvider);

  const items = useMemo(() => {
    const tempItems = [{ title: 'Portfolio', link: '/portfolio' }];

    if (lastSelectedProjectPage) {
      tempItems.push({
        title: 'Project',
        link: `/projects/${lastSelectedProjectPage}/1`,
      });
    }

    if (lastSelectedUnitPage) {
      tempItems.push({
        title: 'Unit',
        link: `/projects/${lastSelectedUnitPage.projectId}/1/units/${lastSelectedUnitPage.unitId}`,
      });
    }

    return tempItems;
  }, [lastSelectedProjectPage, lastSelectedUnitPage]);

  const location = useLocation();

  return (
    <div className="flex items-center rounded-full bg-black px-50 py-5">
      <AppIcon name="loop" className="mr-40 hidden" />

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
        <GlobalSearchBar />
      </div>
    </div>
  );
};

export default MainAppNav;
