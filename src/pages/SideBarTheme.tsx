import { menuClasses, MenuItemStyles } from 'react-pro-sidebar';

export const menuItemStyles: MenuItemStyles = {
  root: {
    fontSize: '14px',
    fontWeight: 500,
  },

  icon: {
    color: '#59d0ff',
    [`&.${menuClasses.open}`]: {
      color: '#e2e2e2',
    },
  },

  SubMenuExpandIcon: {
    color: '#b6b7b9',
    [`&.${menuClasses.open}`]: {
      color: '#CD3185',
    },
  },

  button: {
    paddingLeft: '14px',
    '&:hover': {
      backgroundColor: '#1d3b59cc',
    },
  },

  label: {
    color: '#b6b7b9',
    [`&.${menuClasses.open}`]: {
      color: '#CD3185',
      fontWeight: 600,
    },
  },
};
