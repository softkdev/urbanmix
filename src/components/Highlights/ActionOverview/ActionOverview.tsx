import { Stack } from '@mui/material';
import { Virtuoso } from 'react-virtuoso';

import { ActionItemCategory } from '@/shared/interfaces/Project';

import ActionInfoRow from './ActionInfoRow';

const mockDueDate = new Date();

export type Action = {
  id: string;
  category: ActionItemCategory;
  suffix?: string;
  actionInfo: string;
  overdue: boolean;
  dueDate: Date | null;
  completed: boolean;
};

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
      className="h-[155px] w-full overflow-y-hidden rounded-lg bg-white/[0.08] p-16"
    >
      <Virtuoso
        style={{
          height: 155,
        }}
        data={actions}
        // eslint-disable-next-line react/no-unstable-nested-components
        itemContent={(_, action) => (
          <div className="py-6" key={action.id}>
            <ActionInfoRow
              id={action.id}
              suffix={action.suffix}
              category={action.category}
              actionInfo={action.actionInfo}
              dueDate={mockDueDate}
              onClick={onClick}
            />
          </div>
        )}
      />
    </Stack>
  );
}
