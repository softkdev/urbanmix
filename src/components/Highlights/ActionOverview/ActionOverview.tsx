import { Stack } from '@mui/material';
import { ActionItemCategory } from '@/shared/interfaces/Project';

import ActionInfoRow from './ActionInfoRow';

const mockDueDate = new Date();

export type Action = {
  id: string;
  category: ActionItemCategory;
  actionInfo: string;
};

export const mockActions: Action[] = [
  {
    id: '1',
    category: 'inspect',
    actionInfo: 'Unit 2A > Schedule inspection',
  },
  {
    id: '2',
    category: 'makeReady',
    actionInfo: 'Unit 5B > Send renewal',
  },
  {
    id: '3',
    category: 'inspect',
    actionInfo: 'Unit 11F > Send lease to leasing office',
  },
  {
    id: '4',
    category: 'lease',
    actionInfo: 'Unit 5B > Send make-ready request',
  },
  {
    id: '5',
    category: 'general',
    actionInfo: 'Unit 2A > Schedule inspection',
  },
  {
    id: '6',
    category: 'inspect',
    actionInfo: 'Unit 2A > Schedule inspection',
  },
];

export type ActionOverviewProps = {
  actions: Action[];
  onClick?(id: string): void;
};

export default function ActionOverview({
  actions,
  onClick,
}: ActionOverviewProps) {
  return (
    <Stack
      gap="18px"
      className="h-[155px] w-full overflow-y-auto rounded-lg bg-white/[0.08] p-16"
    >
      {actions.map((action) => (
        <ActionInfoRow
          key={action.id}
          id={action.id}
          category={action.category}
          actionInfo={action.actionInfo}
          dueDate={mockDueDate}
          onClick={onClick}
        />
      ))}
    </Stack>
  );
}
