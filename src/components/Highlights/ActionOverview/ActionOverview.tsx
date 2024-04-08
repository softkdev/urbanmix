import { Stack } from '@mui/material';
import ActionInfoRow from './ActionInfoRow';

export const mockActions = [
  {
    id: '1',
    color: '#FF7395',
    inspectionId: '33',
    actionInfo: 'Unit 2A > Schedule inspection',
  },
  {
    id: '2',
    color: '#C7A3F3',
    inspectionId: '34',
    actionInfo: 'Unit 5B > Send renewal',
  },
  {
    id: '3',
    color: '#8FD3CD',
    inspectionId: '35',
    actionInfo: 'Unit 11F > Send lease to leasing office',
  },
  {
    id: '4',
    color: '#F4AB6F',
    inspectionId: '36',
    actionInfo: 'Unit 5B > Send make-ready request',
  },
  {
    id: '5',
    color: '#FF7395',
    inspectionId: '38',
    actionInfo: 'Unit 2A > Schedule inspection',
  },
  {
    id: '6',
    color: '#FF7395',
    inspectionId: '39',
    actionInfo: 'Unit 2A > Schedule inspection',
  },
];

const mockDueDate = new Date();

export type Action = {
  id: string;
  color: string;
  inspectionId: string;
  actionInfo: string;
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
      className="h-[155px] w-full overflow-y-auto rounded-lg bg-white/[0.08] p-16"
    >
      {actions.map((action) => (
        <ActionInfoRow
          key={action.id}
          id={action.id}
          color={action.color}
          inspectionId={action.inspectionId}
          actionInfo={action.actionInfo}
          dueDate={mockDueDate}
          onClick={onClick}
        />
      ))}
    </Stack>
  );
}
