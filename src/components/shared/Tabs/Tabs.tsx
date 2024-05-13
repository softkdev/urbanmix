import React from 'react';
import { Stack, Tab, Tabs as MuiTabs } from '@mui/material';

import { BadgeTab } from './BadgeTab';
import AppIcon, { iconTypes } from '../AppIcon/AppIcon';

export type TabListItem = {
  tabId: string;
  label: string;
  iconName: string;
  status?: number;
};

export type TabsProps = {
  items: TabListItem[];
  tabKey: string;
  setTabKey: (newValue: string) => void;
};

export function Tabs({ items, tabKey, setTabKey }: TabsProps) {
  const handleChange = (_event: React.SyntheticEvent, newValue: string) => {
    setTabKey(newValue);
  };

  return (
    <Stack className="relative mt-[-7px] h-25 min-h-0">
      <MuiTabs
        value={tabKey}
        onChange={handleChange}
        sx={{
          paddingX: '24px',
          '& .MuiTabs-scroller': {
            display: 'flex',
            height: '25px',
          },
          '& .MuiTabs-flexContainer': {
            gap: '32px !important',
          },
          '& .MuiButtonBase-root': {
            padding: '0 0 8px 0',
            minHeight: 32,
            minWidth: 0,
            width: 'fit-content',
          },
        }}
      >
        {items.map((list) => (
          <Tab
            icon={<AppIcon name={list.iconName as keyof typeof iconTypes} />}
            iconPosition="start"
            sx={{
              '&[aria-selected="false"]': {
                color: '#E6E3E3CC',
                fontWeight: '400',
              },
              '& .MuiButtonBase-root': {
                fontSize: '16px',
                fontWeight: '400',
              },
              '&.Mui-selected .tab-label-badge': {
                backgroundColor: '#CD3185 !important',
              },
            }}
            className="normal-case"
            label={
              list.status ? (
                <BadgeTab label={list.label} status={list.status} />
              ) : (
                list.label
              )
            }
            value={list.tabId}
            key={list.tabId}
          />
        ))}
      </MuiTabs>
      <div className="absolute bottom-0 h-2 w-full bg-stone-200 bg-opacity-10" />
    </Stack>
  );
}
