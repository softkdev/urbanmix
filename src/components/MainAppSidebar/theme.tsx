import { menuClasses, MenuItemStyles } from 'react-pro-sidebar';

const normalColor = '#e6e3e3cc';
const hoverColor = '#FB43A6';
const selectedColor = '#CD3185';

export const menuItemStyles: MenuItemStyles = {
  root: {
    fontSize: '14px',
    fontWeight: 400,
    color: normalColor,
  },

  icon: {
    color: 'inherit',
    [`&.${menuClasses.open}`]: {
      color: selectedColor,
      fontWeight: 500,
    },
    [`&.${menuClasses.active}`]: {
      fontWeight: 500,
      color: selectedColor,
    },
  },

  button: {
    paddingLeft: '14px',
    '&:hover': {
      color: hoverColor,
      background: 'transparent',
    },
  },

  label: {
    color: 'inherit',
    [`&.${menuClasses.open}`]: {
      fontWeight: 500,
      color: selectedColor,
    },
    [`&.${menuClasses.active}`]: {
      fontWeight: 500,
      color: selectedColor,
    },
  },

  subMenuContent: {
    paddingLeft: '42px',
    background:
      'linear-gradient(0deg, rgba(255, 255, 255, 0.03) 0%, rgba(255, 255, 255, 0.03) 100%), #0A0E15',
  },

  SubMenuExpandIcon: {
    color: 'inherit',
    [`&.${menuClasses.open}`]: {
      fontWeight: 500,
      color: selectedColor,
    },
    [`&.${menuClasses.active}`]: {
      fontWeight: 500,
      color: selectedColor,
    },
  },
};
