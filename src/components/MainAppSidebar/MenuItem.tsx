import { ReactNode } from 'react';
import { CSSObject } from '@emotion/styled';
import { SubMenu, MenuItem as UIMenuItem } from 'react-pro-sidebar';

export type IMenuItem = {
  id: string;
  label: string;
  icon?: ReactNode;
  rootStyles?: CSSObject;
  subMenu?: IMenuItem[];
  onClick?: (id: string) => void;
};

export type MenuItemProps = {
  item: IMenuItem;
  activePath: string[];
  onChangeActivePath: (key: string[]) => void;
};

export function MenuItem({
  item,
  activePath,
  onChangeActivePath,
}: MenuItemProps) {
  const handleClickSubMenu = () => {
    onChangeActivePath([item.id]);

    if (item.onClick) {
      item.onClick(item.id);
    }
  };

  const handleClickMenuItem = () => {
    onChangeActivePath([item.id]);

    if (item.onClick) {
      item.onClick(item.id);
    }
  };

  const handleChangeActivePath = (path: string[]) => {
    if (path.length === 0) {
      onChangeActivePath([]);
    } else {
      onChangeActivePath([item.id, ...path]);
    }
  };

  const active = activePath.length > 0 ? activePath[0] === item.id : false;
  const newActivePath = activePath.length > 1 ? activePath.slice(1) : [];

  if (item.subMenu) {
    return (
      <SubMenu
        onClick={handleClickSubMenu}
        label={item.label}
        icon={item.icon}
        rootStyles={item.rootStyles}
        active={active}
      >
        {item.subMenu.map((sub) => (
          <MenuItem
            key={sub.id}
            item={sub}
            activePath={newActivePath}
            onChangeActivePath={handleChangeActivePath}
          />
        ))}
      </SubMenu>
    );
  }

  return (
    <UIMenuItem
      onClick={handleClickMenuItem}
      key={item.id}
      icon={item.icon}
      rootStyles={item.rootStyles}
      active={active}
    >
      {item.label}
    </UIMenuItem>
  );
}
