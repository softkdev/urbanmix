import { TabListItem, Tabs } from '@/components/shared/Tabs/Tabs';

export const tabList: TabListItem[] = [
  {
    tabId: 'actions',
    label: 'Actions',
    iconName: 'bookMark',
  },
  {
    tabId: 'inspection',
    label: 'Inspection',
    iconName: 'eye',
  },
  {
    tabId: 'makeReady',
    label: 'Make-Ready',
    iconName: 'tool',
    status: 2,
  },
  {
    tabId: 'lease',
    label: 'Lease',
    iconName: 'file',
    status: 10,
  },
  {
    tabId: 'files',
    label: 'Files',
    iconName: 'file',
  },
];

export type UnitTabsProps = {
  tabKey: string;
  setTabKey: (newValue: string) => void;
};

export function UnitTabs({ tabKey, setTabKey }: UnitTabsProps) {
  return <Tabs tabKey={tabKey} setTabKey={setTabKey} items={tabList} />;
}
