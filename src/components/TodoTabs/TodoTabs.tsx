import { Stack, Tab, Tabs } from '@mui/material';
import { BadgeTab } from './BadgeTab';

type TodoTabsProps = {
  tabKey: string;
  setTabKey: (newValue: string) => void;
};

export type TodoTabListItem = {
  tabId: string;
  label: string;
  rowCount: number;
};

export const tabList: TodoTabListItem[] = [
  {
    tabId: 'allActions',
    label: 'View All Actions',
    rowCount: 112,
  },
  {
    tabId: 'inspect',
    label: 'Inspection',
    rowCount: 112,
  },
  {
    tabId: 'makeReady',
    label: 'Make Ready',
    rowCount: 112,
  },
  {
    tabId: 'lease',
    label: 'Lease',
    rowCount: 112,
  },
];

export default function TodoTabs({ tabKey, setTabKey }: TodoTabsProps) {
  const handleChange = (_event: React.SyntheticEvent, newValue: string) => {
    setTabKey(newValue);
  };

  return (
    <Stack className="relative mt-[-7px] h-25 min-h-0">
      <Tabs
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
        {tabList.map((list) => (
          <Tab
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
            label={<BadgeTab label={list.label} status={list.rowCount} />}
            value={list.tabId}
            key={list.tabId}
          />
        ))}
      </Tabs>
      <div className="absolute bottom-0 h-2 w-full bg-stone-200 bg-opacity-10" />
    </Stack>
  );
}
