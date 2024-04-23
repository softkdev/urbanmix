import { useEffect, useState } from 'react';
import { Typography, Stack, Skeleton } from '@mui/material';
import dayjs from 'dayjs';

import { getActionItemPayload } from '@/shared/data/data_connector';
import {
  ActionItemCategory,
  ActionItemPayload,
  InspectionActionPayload,
} from '@/shared/interfaces/Project';
import { getActionColorByCategory } from '@/helpers/common';

import AppIcon from '@/components/shared/AppIcon/AppIcon';

export type ActionInfoRowProps = {
  id: string;
  category: ActionItemCategory;
  actionInfo: string;
  suffix?: string;
  dueDate: Date | null;
  overdue?: boolean;
  completed?: boolean;
  onClick?(id: string): void;
};

export default function ActionInfoRow({
  id,
  category,
  actionInfo,
  suffix,
  dueDate,
  overdue,
  completed,
  onClick,
}: ActionInfoRowProps) {
  const [actionItemPayload, setActionItemPayload] =
    useState<ActionItemPayload | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (category === 'inspect') {
      setLoading(true);
      getActionItemPayload(id).then((value) => {
        setLoading(false);
        setActionItemPayload(value);
      });
    }
  }, [category, id]);

  const handleClick = () => {
    if (onClick) {
      onClick(id);
    }
  };

  const extractIdPrefix = () => {
    if (!actionItemPayload) {
      return '';
    }

    const { inspectionId } =
      actionItemPayload.payload as InspectionActionPayload;

    if (!inspectionId) {
      return '';
    }

    return inspectionId.startsWith('INS_') ? inspectionId.slice(4) : '';
  };

  const displayInfo = (
    <>
      {suffix || ''}
      <span className="underline">#{extractIdPrefix()}</span> {actionInfo} due{' '}
      {dayjs(dueDate).format('DD MMM YYYY')}
    </>
  );

  return (
    <Stack
      direction="row"
      gap="12px"
      alignItems="center"
      justifyContent="flex-start"
      onClick={handleClick}
      className="cursor-pointer"
    >
      {loading ? (
        <Skeleton
          animation="wave"
          variant="rounded"
          width="100%"
          height={10}
          sx={{
            background: '#3b3b3b',
            '&::after': {
              background:
                'linear-gradient(90deg, transparent, rgb(38 38 38 / 50%), transparent)',
            },
          }}
        />
      ) : (
        <>
          <Typography
            variant="caption"
            className="truncate leading-[14px] tracking-tight text-stone-200/80"
            align="center"
          >
            <AppIcon
              name="exclamationMark"
              width={16}
              height={16}
              style={{
                color: getActionColorByCategory(category),
                fontSize: 16,
                display: 'inline-block',
                marginRight: '12px',
              }}
            />
            {completed ? (
              <del className="h-14">{displayInfo}</del>
            ) : (
              displayInfo
            )}
          </Typography>

          {!completed && overdue && (
            <div className="rounded bg-stone-200/20 px-4 py-2 text-[8px] font-semibold capitalize leading-[14px] tracking-tight text-stone-200">
              overdue
            </div>
          )}
        </>
      )}
    </Stack>
  );
}
