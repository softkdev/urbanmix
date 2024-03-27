import { useMemo, useState } from 'react';

import { Stack, Typography } from '@mui/material';

import { LeaseLifecycle } from '@/shared/enums';

import ActionOverview, {
  mockActions,
} from '../Highlights/ActionOverview/ActionOverview';
import { HighlightCard } from '../Highlights/HighlightCard';
import { FilterSelect } from '../shared/Selects/FilterSelect';

export function ActionsTabContent() {
  const [statusFilters, setStatusFilters] = useState<string[]>([]);

  const overview = useMemo(() => {
    return {
      id: 1,
      title: (
        <Stack direction="row" gap="8px" alignItems="center">
          <Typography
            variant="body2Medium"
            className="font-semibold text-stone-200"
          >
            Actions
          </Typography>
          <div className="rounded-sm bg-rose-600 px-3 py-1 text-[10px] text-white">
            13
          </div>
        </Stack>
      ),
      content: <ActionOverview actions={mockActions} />,
      className: 'w-fit h-[170px] pt-12 gap-12',
    };
  }, []);

  const filterItem = useMemo(
    () =>
      ({
        label: 'Status',
        items: {
          [LeaseLifecycle.NOTICE]: 'Renewal',
          [LeaseLifecycle.INSPECT]: 'Inspect',
          [LeaseLifecycle.TURNOVER]: 'Make-Ready',
          [LeaseLifecycle.LEASE]: 'Lease',
        },
        value: statusFilters,
        onChange: (selected: string[]) => {
          setStatusFilters(selected);
        },
      }) as {
        label: string;
        items: Record<string, string>;
        value: string[];
        onChange: (value: string[]) => void;
      },
    [statusFilters]
  );

  return (
    <Stack direction="column" gap="16px">
      <FilterSelect
        key={filterItem.label}
        label={filterItem.label}
        items={filterItem.items}
        selected={filterItem.value}
        onSelect={filterItem.onChange}
      />

      <HighlightCard
        key={overview.id}
        title={overview.title}
        className={overview.className}
      >
        {overview.content}
      </HighlightCard>
    </Stack>
  );
}
