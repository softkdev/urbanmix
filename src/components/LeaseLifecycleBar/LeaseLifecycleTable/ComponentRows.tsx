import {
  useCallback,
  useMemo,
  useState,
  useRef,
  MouseEventHandler,
  useLayoutEffect,
} from 'react';

import { v4 as uuidv4 } from 'uuid';

import { Typography, Stack, Button } from '@mui/material';
import { MailOutline, CalendarMonth } from '@mui/icons-material';

import {
  Inspection,
  Unit,
  ConditionReportItem,
} from '@/shared/interfaces/Project';
import {
  InspectSubState,
  InspectionStatus,
  LeaseLifecycle,
  LeaseSubState,
  NoticeSubState,
  TurnoverSubState,
} from '@/shared/enums';
import { convertPseudoDateToRealDate } from '@/helpers/common';

import { DatePickerModal } from '../LeaseLifecycleModal/DatePickerModal';
import { RowDataType, SubStateType, headlessColumn } from '../config';
import {
  colorsByLeaseLifecycle,
  bgColorsEndByLeaseLifeycycle,
} from '../LeaseStatusItem';
import { ScheduleInspectionModal } from '../LeaseLifecycleModal/ScheduleInspectionModal';
import { ConditionReportModal } from '../LeaseLifecycleModal/ConditionReportModal';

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
  state,
  subState,
  date,
  onPickDate,
}: {
  state: LeaseLifecycle;
  subState: SubStateType;
  date?: Date | null;
  onPickDate(date: Date): void;
}) {
  const [anchorPosition, setAnchorPosition] = useState<{
    left: number;
    top: number;
  }>({ left: 0, top: 0 });
  const [anchorOpen, setAnchorOpen] = useState(false);

  const handleOpenCalendar: MouseEventHandler<HTMLButtonElement> = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();

    setAnchorPosition({
      left: rect.left,
      top: rect.top,
    });
    setAnchorOpen(true);
  };

  const handleClose = () => {
    setAnchorPosition({ left: 0, top: 0 });
    setAnchorOpen(false);
  };

  return (
    <Stack
      direction="row"
      alignItems="center"
      sx={{
        background: colorsByLeaseLifecycle[state],
        width: anchorOpen ? 0 : '100px',
      }}
      className="relative min-w-[0px] rounded-[16px]"
    >
      <div
        className="absolute -mx-[220px] h-[20px] w-[300px]"
        style={{
          backgroundColor: bgColorsEndByLeaseLifeycycle[state],
        }}
      />

      <Button
        variant="text"
        onClick={handleOpenCalendar}
        className="leading[24px] h-[24px] min-w-[0px] rounded-[16px] p-[4px] text-center text-white"
        sx={{
          display: anchorOpen ? 'none' : 'flex',
          width: anchorOpen ? 0 : '100px',
        }}
      >
        {date ? getDateStr(date) : <CalendarMonth />}
      </Button>

      <DatePickerModal
        state={state}
        subState={subState}
        open={anchorOpen}
        anchorPosition={anchorPosition}
        onClose={handleClose}
        onPickDate={onPickDate}
      />
    </Stack>
  );
}

export function ScheduleInspectionRow({
  unit,
  inspection,
  date,
  onPickInspection,
}: {
  unit: Unit;
  inspection: Inspection | null;
  date?: Date | null;
  onPickInspection({
    scheduledDate,
    template,
    inspectorId,
  }: {
    scheduledDate: Date;
    template: ConditionReportItem[];
    inspectorId: string;
  }): void;
}) {
  const [anchorPosition, setAnchorPosition] = useState<{
    left: number;
    top: number;
  }>({ left: 0, top: 0 });
  const [anchorOpen, setAnchorOpen] = useState(false);

  const handleOpenCalendar: MouseEventHandler<HTMLButtonElement> = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();

    setAnchorPosition({
      left: rect.left,
      top: rect.top,
    });
    setAnchorOpen(true);
  };

  const handleClose = () => {
    setAnchorPosition({ left: 0, top: 0 });
    setAnchorOpen(false);
  };

  return (
    <Stack
      direction="row"
      alignItems="center"
      sx={{
        background: colorsByLeaseLifecycle[LeaseLifecycle.INSPECT],
        width: anchorOpen ? 0 : '100px',
      }}
      className="relative min-w-[0px] rounded-[16px]"
    >
      <div
        className="absolute -mx-[220px] h-[20px] w-[300px]"
        style={{
          backgroundColor: bgColorsEndByLeaseLifeycycle[LeaseLifecycle.INSPECT],
        }}
      />

      <Button
        variant="text"
        onClick={handleOpenCalendar}
        className="leading[24px] h-[24px] min-w-[0px] rounded-[16px] p-[4px] text-center text-white"
        sx={{
          display: anchorOpen ? 'none' : 'flex',
          width: anchorOpen ? 0 : '100px',
        }}
      >
        {date ? getDateStr(date) : <CalendarMonth />}
      </Button>

      <ScheduleInspectionModal
        open={anchorOpen}
        anchorPosition={anchorPosition}
        unit={unit}
        inspection={inspection}
        onClose={handleClose}
        onPickInspection={onPickInspection}
      />
    </Stack>
  );
}

export function ConditionReportRow({
  inspection,
  onApprove,
  onReInspect,
  onCleanSubMenu,
}: {
  inspection: Inspection;
  onApprove(): void;
  onReInspect(): void;
  onCleanSubMenu(): void;
}) {
  const [anchorPosition, setAnchorPosition] = useState<{
    left: number;
    top: number;
  }>({ left: 0, top: 0 });
  const [anchorOpen, setAnchorOpen] = useState(false);

  const ref = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    if (ref.current) {
      const rect = ref.current.getBoundingClientRect();

      setAnchorOpen(true);
      setAnchorPosition({
        left: rect.left,
        top: rect.top,
      });
    }
  }, []);

  return (
    <Stack
      direction="row"
      alignItems="center"
      className="relative min-w-[0px] rounded-[16px]"
    >
      <Button
        ref={ref}
        variant="text"
        className="leading[24px] h-[24px] min-w-[0px] rounded-[16px] p-0"
      />

      <div
        className="absolute -mx-[220px] h-[20px] w-[300px]"
        style={{
          backgroundColor: bgColorsEndByLeaseLifeycycle[LeaseLifecycle.INSPECT],
        }}
      />

      <ConditionReportModal
        open={anchorOpen}
        anchorPosition={anchorPosition}
        onClose={onCleanSubMenu}
        inspection={inspection}
        onApprove={onApprove}
        onReInspect={onReInspect}
      />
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
          state={LeaseLifecycle.NOTICE}
          subState={NoticeSubState.ScheduleMoveOut}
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
  const handlePickInspection = useCallback(
    ({
      scheduledDate,
      template,
      inspectorId,
    }: {
      scheduledDate: Date;
      template: ConditionReportItem[];
      inspectorId: string;
    }) => {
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
          scheduledDate,
          inspectorId,
        });
      } else {
        onChangeInspection({
          id: uuidv4(),
          unitId: unit.id,
          buildingId: 1,
          scheduledDate,
          actualDate: null,
          inspectorId,
          status: InspectionStatus.Scheduled,
          conditionReport: template,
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
        <ScheduleInspectionRow
          unit={unit}
          inspection={inspection}
          date={convertPseudoDateToRealDate(inspection?.scheduledDate)}
          onPickInspection={handlePickInspection}
        />
      ),
    };

    return [calendarRow];
  }, [handlePickInspection, inspection, unit]);
}

export function useConditionReportRows(
  show: boolean,
  unit: Unit | null,
  inspection: Inspection | null,
  onChangeUnit: (unit: Unit) => void,
  onChangeInspection: (inspection: Inspection) => void,
  onCleanSubMenu: () => void
): RowDataType[] {
  const handleChangeApprove = useCallback(() => {
    if (!unit) {
      return;
    }

    onChangeUnit({
      ...unit,
      currentSubState: InspectSubState.AssignGC,
    });

    if (!inspection) {
      return;
    }

    onChangeInspection({
      ...inspection,
      status: InspectionStatus.Approved,
    });
  }, [inspection, onChangeInspection, onChangeUnit, unit]);

  const handleChangeReInspect = useCallback(() => {
    if (!unit) {
      return;
    }

    onChangeUnit({
      ...unit,
      currentSubState: InspectSubState.ScheduleInspection,
    });

    if (!inspection) {
      return;
    }

    onChangeInspection({
      ...inspection,
      status: InspectionStatus.RequireReinspection,
    });
  }, [inspection, onChangeInspection, onChangeUnit, unit]);

  return useMemo(() => {
    if (!unit || !inspection || !show) {
      return [];
    }

    const conditionRow = {
      key: 'conditionRow',
      [headlessColumn.id]: (
        <ConditionReportRow
          inspection={inspection}
          onApprove={handleChangeApprove}
          onReInspect={handleChangeReInspect}
          onCleanSubMenu={onCleanSubMenu}
        />
      ),
    };

    return [conditionRow];
  }, [
    handleChangeApprove,
    handleChangeReInspect,
    inspection,
    onCleanSubMenu,
    show,
    unit,
  ]);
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
          state={LeaseLifecycle.INSPECT}
          subState={InspectSubState.ScheduleTurnoverStart}
          date={convertPseudoDateToRealDate(unit.scheduledTurnoverStartDate)}
          onPickDate={handlePickDate}
        />
      ),
    };

    return [calendarRow];
  }, [handlePickDate, unit]);
}
