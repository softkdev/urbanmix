import { ReactNode } from 'react';

import { Stack, Typography } from '@mui/material';

import { ActionItemCategory } from '@/shared/interfaces/Project';
import { getActionColorByCategory } from '@/components/UnitTabs/ActionsTabContent';

import AppIcon from '@/components/shared/AppIcon/AppIcon';

export type ModalContentProps = {
  actionCategory: ActionItemCategory;
  headerTitle: ReactNode;
  actionComponent: ReactNode;
  onChangeModalOpen: (val: boolean) => void;
  children: ReactNode;
};

export function ModalContent({
  actionCategory,
  headerTitle,
  actionComponent,
  onChangeModalOpen,
  children,
}: ModalContentProps) {
  return (
    <Stack gap="16px" className="rounded-[10px] bg-gray-950 p-32 ">
      <AppIcon
        name="close"
        className="absolute right-16 top-16 cursor-pointer text-stone-300"
        onClick={() => onChangeModalOpen(false)}
      />

      <Stack direction="column" gap="24px">
        <Stack direction="column" gap="8px">
          <Stack direction="row" gap="4px" alignItems="center">
            <AppIcon
              name="info"
              style={{ color: getActionColorByCategory(actionCategory) }}
            />
            <Typography
              variant="caption2"
              className="uppercase text-stone-200 text-opacity-80"
            >
              Action required
            </Typography>
          </Stack>

          <Typography variant="h4" className="!text-white">
            {headerTitle}
          </Typography>
        </Stack>

        {children}

        <Stack direction="row" gap="24px">
          {actionComponent}
        </Stack>
      </Stack>
    </Stack>
  );
}
