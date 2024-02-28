import { useState, useEffect, useMemo } from 'react';
import { Sidebar, Menu } from 'react-pro-sidebar';

import AppIcon from '@/components/shared/AppIcon/AppIcon';
import { ArrowIcon } from '@/components/shared/Icons/ArrowIcon';

import { useLoading } from '@/shared/context/UIContextProvider';
import { useAlert } from '@/contexts/Alert/AlertContext';

import { Project } from '@/shared/interfaces/Project';
import { getAllProjects } from '@/shared/data/data_connector';

import { menuItemStyles } from './theme';
import { MenuItem, IMenuItem } from './MenuItem';

export function MainAppSidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [activePath, setActiveKey] = useState<string[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);

  const { createLoading } = useLoading();
  const { showAlert } = useAlert();

  useEffect(() => {
    const loader = createLoading();

    loader.startLoading({ title: 'Loading Projects...' });

    getAllProjects().then((value) => {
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
        icon: <AppIcon name="portfolio" width={17} />,
        rootStyles: {
          borderBottom: '1px solid rgba(255,255,255,0.12)',
          maxHeight: '400px',
          overflowY: 'auto',
        },
        subMenu: [
          ...projects.map((project) => ({
            id: project.id,
            label: project.name,
            subMenu: [
              ...project.buildings[0].units.map((unit) => ({
                id: unit.id,
                label: unit.name || unit.id,
              })),
            ],
          })),
        ],
      },
      {
        id: 'todoToday',
        label: 'To-Do Today',
        icon: <AppIcon name="bookMark" width={17} />,
      },
      {
        id: 'calendar',
        label: 'Calendar',
        icon: <AppIcon name="calendar" width={17} />,
      },
      {
        id: 'renewal',
        label: 'Renewal',
        icon: <AppIcon name="file" width={17} />,
      },
      {
        id: 'inspection',
        label: 'Inspection',
        icon: <AppIcon name="eye" width={17} />,
      },
      {
        id: 'makeReady',
        label: 'Make Ready',
        icon: <AppIcon name="tool" width={17} />,
      },
      {
        id: 'marketing',
        label: 'Marketing',
        icon: <AppIcon name="globe" width={17} />,
      },
    ];
  }, [projects]);

  return (
    <Sidebar
      collapsed={collapsed}
      breakPoint="md"
      rootStyles={{
        color: '#8ba1b7',
        height: '100%',
        border: 'none',
      }}
      backgroundColor="rgba(255, 255, 255, 0.03)"
      collapsedWidth="64px"
      width="218px"
    >
      <div className="flex w-full items-center justify-end p-16">
        <ArrowIcon
          className={`cursor-pointer ${collapsed && 'rotate-180'}`}
          onClick={() => setCollapsed(!collapsed)}
        />
      </div>

      <Menu
        className="text-sm"
        menuItemStyles={menuItemStyles}
        renderExpandIcon={({ open }) =>
          collapsed ? null : (
            <AppIcon name={open ? 'arrowUp' : 'arrowDown'} width={17} />
          )
        }
      >
        {menuItems.map((item) => (
          <MenuItem
            key={item.id}
            item={item}
            activePath={activePath}
            onChangeActivePath={setActiveKey}
          />
        ))}
      </Menu>
    </Sidebar>
  );
}
