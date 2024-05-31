import { ReactNode } from 'react';

import { Stack, Typography } from '@mui/material';

import { ActionItemCategory } from '@/shared/interfaces/Project';
import { getActionColorByCategory } from '@/helpers/common';

import AppIcon from '@/components/shared/AppIcon/AppIcon';

export type ModalContentProps = {
  actionCategory: ActionItemCategory;
  closeComponent?: ReactNode;
  headerTitle: ReactNode;
  description?: ReactNode;
  actionComponent: ReactNode;
  background?: string;
  width?: string;
  height?: string;
  padding?: string;
  onChangeModalOpen: (val: boolean) => void;
  children?: ReactNode;
};

export function ModalContent({
  actionCategory,
  closeComponent,
  headerTitle,
  description,
  actionComponent,
  background,
  width,
  height,
  padding,
  onChangeModalOpen,
  children,
}: ModalContentProps) {
  return (
    <Stack
      gap="24px"
      className="relative rounded-[10px] border-[5px]"
      sx={{
        background: background || '#0A0E15',
        width,
        height,
        padding: padding || '32px',
        borderColor: getActionColorByCategory(actionCategory),
      }}
    >
      {closeComponent || (
        <AppIcon
          name="close"
          className="absolute right-16 top-16 cursor-pointer text-stone-300"
          onClick={() => onChangeModalOpen(false)}
        />
      )}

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
        {description && (
          <Typography variant="caption" className="!text-white">
            {description}
          </Typography>
        )}
      </Stack>

      {children}

      <Stack direction="row" gap="24px">
        {actionComponent}
      </Stack>
    </Stack>
  );
}
