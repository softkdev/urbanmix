import React from 'react';
import { Sidebar, Menu, MenuItem, SubMenu } from 'react-pro-sidebar';

import { ArrowIcon } from '@/components/shared/Icons/ArrowIcon';

import logo from '@/assets/images/logo/logo.svg';
import portfolioIconSrc from '@/assets/images/icons/icon-portfolio.svg';
import bookMarkIconSrc from '@/assets/images/icons/icon-bookmark.svg';
import searchIconSrc from '@/assets/images/icons/icon-search.svg';
import calrendarIconSrc from '@/assets/images/icons/icon-calendar-2.svg';
import avatarIconSrc from '@/assets/images/icons/icon-avatar.svg';
import arrowDownIconSrc from '@/assets/images/icons/icon-arrow-down.svg';
import eyeIconSrc from '@/assets/images/icons/icon-eye.svg';
import textFileIconSrc from '@/assets/images/icons/icon-file-text.svg';
import toolIconSrc from '@/assets/images/icons/icon-tool.svg';
import globeIconSrc from '@/assets/images/icons/icon-globe.svg';

import { menuItemStyles } from './SideBarTheme';

const menuItems = [
  {
    id: 'portfolio',
    label: 'Portfolio',
    icon: <img src={portfolioIconSrc} alt="portfolio" width={17} />,
    content: [
      'The Dime',
      'Green House',
      'Building 1',
      'Building 2',
      'Building 3',
      'Building 4',
    ],
  },
  {
    id: 'todoToday',
    label: 'To-Do Today',
    icon: (
      <img src={bookMarkIconSrc} color="white" alt="calrendar" width={17} />
    ),
  },
  {
    id: 'calendar',
    label: 'Calendar',
    icon: (
      <img src={calrendarIconSrc} color="white" alt="calrendar" width={17} />
    ),
  },
  {
    id: 'renewal',
    label: 'Renewal',
    icon: (
      <img src={textFileIconSrc} color="white" alt="text-file" width={17} />
    ),
  },
  {
    id: 'inspection',
    label: 'Inspection',
    icon: <img src={eyeIconSrc} color="white" alt="eye" width={17} />,
  },
  {
    id: 'makeReady',
    label: 'Make Ready',
    icon: <img src={toolIconSrc} color="white" alt="tool" width={17} />,
  },
  {
    id: 'marketing',
    label: 'Marketing',
    icon: <img src={globeIconSrc} color="white" alt="globe" width={17} />,
  },
];

const UIStuff: React.FC = () => {
  const [collapsed, setCollapsed] = React.useState<boolean>(false);

  return (
    <div className="w-full">
      {/* Header */}
      <div className="flex h-[62px] w-full items-center justify-between border-b border-white border-opacity-10 bg-[#0A0E15] pl-24 pr-16">
        <img src={logo} alt="Logo" width={105} />
        <div className="flex items-center justify-between gap-24">
          <div className="flex gap-8">
            <img src={calrendarIconSrc} alt="Logo" width={17} />
            <div className="text-sm font-normal text-white text-opacity-60 ">
              14 Feb 2024
            </div>
          </div>
          <div className="flex h-36 w-[300px] items-center rounded-lg border border-white border-opacity-5 p-11">
            <img src={searchIconSrc} alt="search" width={17} />
            <input
              type="text"
              className=".placeholder-white .placeholder-opacity-40 ml-10 flex-grow rounded bg-transparent text-sm outline-none"
              placeholder="Search for projects, units, teams"
            />
          </div>
          <div className="flex h-36 w-[62px] justify-end rounded-lg border-white border-opacity-5 bg-black p-4">
            <div className="flex h-full flex-grow items-center justify-center">
              <img src={arrowDownIconSrc} alt="arrow" width={10} />
            </div>
            <div className="bg-prounded-sm rounded bg-purple-400">
              <img src={avatarIconSrc} color="white" alt="avatar" width={29} />
            </div>
          </div>
        </div>
      </div>
      {/* Header */}

      <div className="h-[calc(100vh_-_62px)]">
        <Sidebar
          collapsed={collapsed}
          breakPoint="md"
          rootStyles={{
            color: '#8ba1b7',
            height: '100%',
            border: 'none',
          }}
          collapsedWidth="64px"
          width="218px"
        >
          <div className="h-full bg-[#0A0E15]">
            <div className="flex w-full items-center justify-end p-16 pr-20">
              <ArrowIcon
                className={`cursor-pointer ${collapsed && 'rotate-180'}`}
                onClick={() => setCollapsed(!collapsed)}
              />
            </div>
            <div>
              <Menu
                className="bg-[#0A0E15] text-[14px]"
                menuItemStyles={menuItemStyles}
              >
                {menuItems.map((item) => {
                  if (item.content)
                    return (
                      <SubMenu
                        label={item.label}
                        className="border-b-gray-300"
                        icon={item.icon}
                      >
                        {item.content.map((sub) => (
                          <MenuItem className="bg-[#0A0E15] text-[14px]">
                            <div className="pl-40">{sub}</div>
                          </MenuItem>
                        ))}
                      </SubMenu>
                    );
                  return (
                    <MenuItem
                      className="text-[14px] text-stone-200"
                      icon={item.icon}
                    >
                      {item.label}
                    </MenuItem>
                  );
                })}
              </Menu>
            </div>
          </div>
        </Sidebar>
      </div>
    </div>
  );
};

export default UIStuff;
