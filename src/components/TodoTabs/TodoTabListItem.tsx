import { ActionItemCategory } from '@/shared/interfaces/Project';

export type TodoTabListItem = {
  tabId: string;
  label: string;
  action: ActionItemCategory | undefined;
  rowCount?: number;
};
