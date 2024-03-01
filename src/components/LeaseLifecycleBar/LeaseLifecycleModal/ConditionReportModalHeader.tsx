import { Stack, Typography, Chip } from '@mui/material';
import dayjs from 'dayjs';

import { Inspection } from '@/shared/interfaces/Project';
import { InspectSubState } from '@/shared/enums';
import { convertPseudoDateToRealDate } from '@/helpers/common';

import { ConditionStatistics } from './ConditionStatistics';

type ConditionReportModalHeaderProps = {
  inspection: Inspection;
};

export function ConditionReportModalHeader({
  inspection,
}: ConditionReportModalHeaderProps) {
  const date = inspection.actualDate
    ? inspection.actualDate
    : inspection.scheduledDate;

  return (
    <Stack direction="row" justifyContent="space-between">
      <Stack gap="9px">
        <Typography variant="h4" className="h-[46px] uppercase text-white">
          {InspectSubState.ConditionReport}
        </Typography>

        <Stack direction="row" gap="16px" alignItems="center">
          <Chip
            className="rounded-[6px] !bg-[rgba(255,255,255,0.20)] px-[8px] py-[4px] text-[11px] text-white"
            label={inspection.status}
          />

          <Stack gap="8px" direction="row" alignItems="center">
            <Typography variant="caption3" className="font-semibold text-white">
              Overall Condition
            </Typography>
            <ConditionStatistics items={inspection.conditionReport || []} />
          </Stack>
        </Stack>
      </Stack>

      <Stack gap="4px">
        <Typography variant="caption3" className="text-white">
          Inspector Name: {inspection.inspectorId}
        </Typography>

        <Typography variant="caption3" className="text-white">
          Inspection Date:{' '}
          {dayjs(convertPseudoDateToRealDate(date)).format('MM.DD.YYYY')}
        </Typography>
      </Stack>
    </Stack>
  );
}
