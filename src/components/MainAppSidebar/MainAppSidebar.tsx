import { useState, useEffect, useMemo } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Sidebar, Menu } from 'react-pro-sidebar';
import { Stack } from '@mui/material';

import AppIcon from '@/components/shared/AppIcon/AppIcon';
import { ArrowIcon } from '@/components/shared/Icons/ArrowIcon';

import { useLoading } from '@/shared/context/UIContextProvider';
import { useAlert } from '@/contexts/Alert/AlertContext';

import { Project } from '@/shared/interfaces/Project';
import { getProjects } from '@/shared/data/data_connector';

import { menuItemStyles } from './theme';
import { MenuItem, IMenuItem } from './MenuItem';

export function MainAppSidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { projectId, buildingId } = useParams<{
    projectId?: string;
    buildingId?: string;
  }>();

  const [collapsed, setCollapsed] = useState(false);

  const [activePath, setActivePath] = useState<string[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);

  const { createLoading } = useLoading();
  const { showAlert } = useAlert();

  useEffect(() => {
    const pathName = location.pathname;

    if (pathName === '/portfolio') {
      setActivePath(['portfolio']);
    }
  }, [location]);

  useEffect(() => {
    if (projectId && buildingId) {
      setActivePath(['portfolio', projectId]);
    }
  }, [projectId, buildingId]);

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

  const menuItems: IMenuItem[] = useMemo(() => {
    return [
      {
        id: 'portfolio',
        label: 'Portfolio',
        icon: <AppIcon name="portfolio" fontSize={16} />,
        rootStyles: {
          borderBottom: '1px solid rgba(255,255,255,0.12)',
          paddingBottom: '12px',
          paddingTop: '12px',
          maxHeight: '400px',
          overflowY: 'auto',
        },
        subMenu: [
          ...projects.map((project) => ({
            id: project.id,
            label: project.name,
            onClick: () =>
              navigate(`/projects/${project.id}/${project.buildings[0].id}/`),
          })),
        ],
        onClick: () => navigate('/portfolio'),
      },
      {
        id: 'todoToday',
        label: 'To-Do Today',
        icon: <AppIcon name="bookMark" fontSize={16} />,
      },
      {
        id: 'calendar',
        label: 'Calendar',
        icon: <AppIcon name="calendar" fontSize={16} />,
      },
      {
        id: 'renewal',
        label: 'Renewal',
        icon: <AppIcon name="file" fontSize={16} />,
      },
      {
        id: 'inspection',
        label: 'Inspection',
        icon: <AppIcon name="eye" fontSize={16} />,
      },
      {
        id: 'makeReady',
        label: 'Make Ready',
        icon: <AppIcon name="tool" fontSize={16} />,
      },
      {
        id: 'marketing',
        label: 'Marketing',
        icon: <AppIcon name="globe" fontSize={16} />,
      },
    ];
  }, [navigate, projects]);

  return (
    <Sidebar
      collapsed={collapsed}
      breakPoint="md"
      rootStyles={{
        height: '100%',
        border: 'none',
      }}
      backgroundColor="rgba(255, 255, 255, 0.03)"
      collapsedWidth="64px"
      width="218px"
    >
      <Stack className="h-full">
        <div className="h-[calc(100%-64px)] overflow-auto">
          <Menu
            className="text-sm"
            menuItemStyles={menuItemStyles}
            renderExpandIcon={() => null}
          >
            {menuItems.map((item) => (
              <MenuItem
                key={item.id}
                item={item}
                activePath={activePath}
                onChangeActivePath={setActivePath}
              />
            ))}
          </Menu>
        </div>

        <div className="flex w-full items-center justify-end px-16 py-24">
          <ArrowIcon
            className={`cursor-pointer ${collapsed && 'rotate-180'}`}
            onClick={() => setCollapsed(!collapsed)}
          />
        </div>
      </Stack>
    </Sidebar>
  );
}
