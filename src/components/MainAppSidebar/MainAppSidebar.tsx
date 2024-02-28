import { useState } from 'react';
import { Sidebar, Menu } from 'react-pro-sidebar';

import AppIcon from '@/components/shared/AppIcon/AppIcon';
import { ArrowIcon } from '@/components/shared/Icons/ArrowIcon';

import { menuItemStyles } from './theme';
import { MenuItem, IMenuItem } from './MenuItem';

const menuItems: IMenuItem[] = [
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
      {
        id: 'The Dime',
        label: 'The Dime',
        subMenu: [
          { id: 'Unit 1', label: 'Unit 1' },
          { id: 'Unit 2', label: 'Unit 2' },
          { id: 'Unit 3', label: 'Unit 3' },
          { id: 'Unit 4', label: 'Unit 4' },
        ],
      },
      {
        id: 'Green House',
        label: 'Green House',
        subMenu: [
          { id: 'Unit 1', label: 'Unit 1' },
          { id: 'Unit 2', label: 'Unit 2' },
          { id: 'Unit 3', label: 'Unit 3' },
          { id: 'Unit 4', label: 'Unit 4' },
        ],
      },
      {
        id: 'Building 1',
        label: 'Building 1',
        subMenu: [
          { id: 'Unit 1', label: 'Unit 1' },
          { id: 'Unit 2', label: 'Unit 2' },
          { id: 'Unit 3', label: 'Unit 3' },
          { id: 'Unit 4', label: 'Unit 4' },
        ],
      },
      {
        id: 'Building 2',
        label: 'Building 2',
        subMenu: [
          { id: 'Unit 1', label: 'Unit 1' },
          { id: 'Unit 2', label: 'Unit 2' },
          { id: 'Unit 3', label: 'Unit 3' },
          { id: 'Unit 4', label: 'Unit 4' },
        ],
      },
      {
        id: 'Building 3',
        label: 'Building 3',
        subMenu: [
          { id: 'Unit 1', label: 'Unit 1' },
          { id: 'Unit 2', label: 'Unit 2' },
          { id: 'Unit 3', label: 'Unit 3' },
          { id: 'Unit 4', label: 'Unit 4' },
        ],
      },
      {
        id: 'Building 4',
        label: 'Building 4',
        subMenu: [
          { id: 'Unit 1', label: 'Unit 1' },
          { id: 'Unit 2', label: 'Unit 2' },
          { id: 'Unit 3', label: 'Unit 3' },
          { id: 'Unit 4', label: 'Unit 4' },
        ],
      },
      {
        id: 'Building 5',
        label: 'Building 5',
        subMenu: [
          { id: 'Unit 1', label: 'Unit 1' },
          { id: 'Unit 2', label: 'Unit 2' },
          { id: 'Unit 3', label: 'Unit 3' },
          { id: 'Unit 4', label: 'Unit 4' },
        ],
      },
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

export function MainAppSidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [activePath, setActiveKey] = useState<string[]>([]);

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
