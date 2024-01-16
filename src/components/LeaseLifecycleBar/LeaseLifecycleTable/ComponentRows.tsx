import { useCallback, useMemo, useState, MouseEventHandler } from 'react';

import { v4 as uuidv4 } from 'uuid';
import dayjs, { Dayjs } from 'dayjs';
import { Typography, Stack, Button, Popover } from '@mui/material';
import { MailOutline, CalendarMonth } from '@mui/icons-material';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DateCalendar } from '@mui/x-date-pickers/DateCalendar';

import { Inspection, Unit } from '@/shared/interfaces/Project';
import {
  InspectSubState,
  LeaseLifecycle,
  LeaseSubState,
  NoticeSubState,
  TurnoverSubState,
} from '@/shared/enums';
import { convertPseudoDateToRealDate } from '@/helpers/common';
import { RowDataType, headlessColumn } from '../config';

function getSuffix(num: number) {
  let suffix = 'th';

  switch (num) {
    case 1: {
      suffix = 'st';
      break;
    }
    case 2: {
      suffix = 'nd';
      break;
    }
    case 3: {
      suffix = 'rd';
      break;
    }
    default: {
      suffix = 'th';
      break;
    }
  }

  return suffix;
}

const getDateStr = (date: Date): string => {
  const year = String(date.getFullYear()).slice(2);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${month}/${day}/${year}`;
};

export function NoticeRow({
  date,
  label,
  onClickEmail,
}: {
  date?: Date | null;
  label: string;
  onClickEmail?(): void;
}) {
  const buttonClassNames =
    'h-[24px] w-[100px] rounded-[16px] bg-[#4E4E55] text-white text-center leading-[24px]';

  return (
    <Stack
      direction="row"
      alignItems="center"
      justifyContent="space-between"
      className="w-[230px]"
    >
      <Stack direction="row" alignItems="center" gap="12px" className="p-[4px]">
        <div
          className="h-[16px] w-[16px] rounded-full"
          style={{
            border: `2px solid white`,
            background: date ? 'white' : 'transparent',
          }}
        />
        <Typography variant="captionMedium" className="text-white">
          {label}
        </Typography>
      </Stack>
      {date ? (
        <Typography variant="captionMedium" className={buttonClassNames}>
          {getDateStr(date)}
        </Typography>
      ) : (
        <Button
          variant="contained"
          onClick={onClickEmail}
          className={buttonClassNames}
        >
          <MailOutline className="text-white" />
        </Button>
      )}
    </Stack>
  );
}

export function Accepted({
  accepted,
  onChangeAccepted,
}: {
  accepted?: boolean | null;
  onChangeAccepted(accpeted: boolean): void;
}) {
  const btnClassName =
    'h-[24px] rounded-[16px] text-[14px] font-normal text-white p-[4px] hover:bg-[#b5b5b5] w-[100px]';
  const iconClassName = 'ml-[4px] h-[16px] w-[16px] rounded-full';

  return (
    <Stack direction="row" gap="30px" alignItems="center">
      <Button
        onClick={() => onChangeAccepted(true)}
        startIcon={
          <div
            className={iconClassName}
            style={{
              border: `2px solid white`,
              background: accepted ? 'white' : 'transparent',
            }}
          />
        }
        className={btnClassName}
        sx={{ background: accepted ? '#4E4E55 !important' : 'transparent' }}
      >
        Accepted
      </Button>
      <Button
        onClick={() => onChangeAccepted(false)}
        startIcon={
          <div
            className={iconClassName}
            style={{
              border: `2px solid white`,
              background: !accepted ? 'white' : 'transparent',
            }}
          />
        }
        className={btnClassName}
        sx={{ background: !accepted ? '#4E4E55 !important' : 'transparent' }}
      >
        Rejected
      </Button>
    </Stack>
  );
}

export function DateRow({
  date,
  color,
  onPickDate,
}: {
  date?: Date | null;
  color: string;
  onPickDate(date: Date): void;
}) {
  const [value, setValue] = useState<Dayjs | null>(dayjs(new Date()));
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);

  const handleOpenCalendar: MouseEventHandler<HTMLButtonElement> = (e) => {
    setAnchorEl(e.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleClickChoose = () => {
    if (value) {
      onPickDate(value.toDate());
      handleClose();
    }
  };

  const open = Boolean(anchorEl);

  return (
    <Stack
      direction="row"
      alignItems="center"
      sx={{ background: color }}
      className="w-[100px] rounded-[16px]"
    >
      {date ? (
        <Typography
          variant="captionMedium"
          className="h-[24px] w-[100px] rounded-[16px] text-center leading-[24px] text-white"
        >
          {getDateStr(date)}
        </Typography>
      ) : (
        <Button
          variant="contained"
          onClick={handleOpenCalendar}
          className="h-[24px] w-[100px] rounded-[16px] p-[4px]"
        >
          <CalendarMonth />
        </Button>
      )}

      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'center',
          horizontal: 'left',
        }}
        transformOrigin={{
          vertical: 'center',
          horizontal: 'left',
        }}
        slotProps={{
          paper: {
            sx: { border: `8px solid ${color}!important` },
          },
        }}
      >
        <LocalizationProvider
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
          dateAdapter={AdapterDayjs}
        >
          <DateCalendar
            value={value}
            onChange={(newValue: dayjs.Dayjs | null) => setValue(newValue)}
            slotProps={{
              calendarHeader: {
                className: 'text-white',
              },
              day: {
                className: 'text-white',
              },
              leftArrowIcon: {
                className: 'text-white',
              },
              rightArrowIcon: {
                className: 'text-white',
              },
              previousIconButton: {
                className: 'text-white',
              },
              switchViewIcon: {
                className: 'text-white',
              },
              switchViewButton: {
                className: 'text-white',
              },
            }}
            className="bg-black text-white"
          />
        </LocalizationProvider>

        <Button
          variant="contained"
          onClick={handleClickChoose}
          color="secondary"
          className=" bg-[rgba(245,40,169,0.60)]"
          fullWidth
          disabled={value === null}
        >
          Choose
        </Button>
      </Popover>
    </Stack>
  );
}

export function useSendRenewalOfferRows(
  unit: Unit | null,
  onChangeUnit: (unit: Unit) => void
): RowDataType[] {
  const handleChangeAccepted = useCallback(
    (accepted: boolean) => {
      if (!unit) {
        return;
      }

      const currentState = accepted
        ? LeaseLifecycle.LEASE
        : LeaseLifecycle.NOTICE;
      const currentSubState = accepted
        ? LeaseSubState.SignContract
        : NoticeSubState.ScheduleMoveOut;

      onChangeUnit({
        ...unit,
        renewalAccepted: accepted,
        currentState,
        currentSubState,
      });
    },
    [onChangeUnit, unit]
  );

  const handleClickEmail = useCallback(() => {
    if (!unit) {
      return;
    }

    onChangeUnit({
      ...unit,
      renewalNotices: [...unit.renewalNotices, new Date()],
    });
  }, [onChangeUnit, unit]);

  return useMemo((): RowDataType[] => {
    if (!unit) {
      return [];
    }

    const noticeRows = unit.renewalNotices.map((date, index) => ({
      key: `${index + 1}${getSuffix(index + 1)} Notice`,
      [headlessColumn.id]: (
        <NoticeRow
          key={`${index + 1}${getSuffix(index + 1)} Notice`}
          label={`${index + 1}${getSuffix(index + 1)} Notice`}
          date={convertPseudoDateToRealDate(date)}
        />
      ),
    }));

    const noticeWithEmailRow = {
      key: `${unit.renewalNotices.length + 1}${getSuffix(
        unit.renewalNotices.length + 1
      )} Notice`,
      [headlessColumn.id]: (
        <NoticeRow
          key={`${unit.renewalNotices.length + 1}${getSuffix(
            unit.renewalNotices.length + 1
          )} Notice`}
          label={`${unit.renewalNotices.length + 1}${getSuffix(
            unit.renewalNotices.length + 1
          )} Notice`}
          onClickEmail={handleClickEmail}
        />
      ),
    };

    const acceptedRow = {
      key: 'acceptedRow',
      [headlessColumn.id]: (
        <Accepted
          accepted={unit.renewalAccepted}
          onChangeAccepted={handleChangeAccepted}
        />
      ),
    };

    return [...noticeRows, noticeWithEmailRow, acceptedRow];
  }, [handleChangeAccepted, handleClickEmail, unit]);
}

export function useScheduleMoveOutRows(
  unit: Unit | null,
  onChangeUnit: (unit: Unit) => void
): RowDataType[] {
  const handlePickDate = useCallback(
    (date: Date) => {
      if (!unit) {
        return;
      }

      onChangeUnit({
        ...unit,
        scheduledMoveOutDate: date,
        currentState: LeaseLifecycle.INSPECT,
        currentSubState: InspectSubState.ScheduleInspection,
      });
    },
    [onChangeUnit, unit]
  );

  return useMemo(() => {
    if (!unit) {
      return [];
    }

    const calendarRow = {
      key: 'date',
      [headlessColumn.id]: (
        <DateRow
          color="#4E4E55"
          date={convertPseudoDateToRealDate(unit.scheduledMoveOutDate)}
          onPickDate={handlePickDate}
        />
      ),
    };

    return [calendarRow];
  }, [handlePickDate, unit]);
}

export function useScheduleInspectionRows(
  unit: Unit | null,
  inspection: Inspection | null,
  onChangeUnit: (unit: Unit) => void,
  onChangeInspection: (inspection: Inspection) => void
): RowDataType[] {
  const handlePickDate = useCallback(
    (date: Date) => {
      if (!unit) {
        return;
      }

      onChangeUnit({
        ...unit,
        currentState: LeaseLifecycle.INSPECT,
        currentSubState: InspectSubState.ConditionReport,
      });

      if (inspection) {
        onChangeInspection({
          ...inspection,
          scheduledDate: date,
        });
      } else {
        onChangeInspection({
          id: uuidv4(),
          unitId: unit.id,
          buildingId: 1,
          scheduledDate: date,
          actualDate: null,
          inspectorId: null,
          conditionReport: [],
        });
      }
    },
    [inspection, onChangeInspection, onChangeUnit, unit]
  );

  return useMemo(() => {
    if (!unit) {
      return [];
    }

    const calendarRow = {
      key: 'date',
      [headlessColumn.id]: (
        <DateRow
          color="#CD3185"
          date={convertPseudoDateToRealDate(inspection?.scheduledDate)}
          onPickDate={handlePickDate}
        />
      ),
    };

    return [calendarRow];
  }, [handlePickDate, inspection, unit]);
}

export function useScheduleTurnoverRows(
  unit: Unit | null,
  onChangeUnit: (unit: Unit) => void
): RowDataType[] {
  const handlePickDate = useCallback(
    (date: Date) => {
      if (!unit) {
        return;
      }

      onChangeUnit({
        ...unit,
        scheduledTurnoverStartDate: date,
        currentState: LeaseLifecycle.TURNOVER,
        currentSubState: TurnoverSubState.Start,
      });
    },
    [onChangeUnit, unit]
  );

  return useMemo(() => {
    if (!unit) {
      return [];
    }

    const calendarRow = {
      key: 'date',
      [headlessColumn.id]: (
        <DateRow
          color="#CD3185"
          date={convertPseudoDateToRealDate(unit.scheduledTurnoverStartDate)}
          onPickDate={handlePickDate}
        />
      ),
    };

    return [calendarRow];
  }, [handlePickDate, unit]);
}
