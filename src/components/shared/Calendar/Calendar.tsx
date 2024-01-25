import dayjs, { Dayjs } from 'dayjs';

import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DateCalendar } from '@mui/x-date-pickers/DateCalendar';

export type CalendarProps = {
  value: Date | null;
  onChange(value: Date | null): void;
};

export function Calendar({ value, onChange }: CalendarProps) {
  const handleChange = (newValue: Dayjs | null) => {
    onChange(newValue ? newValue.toDate() : null);
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <DateCalendar
        value={value ? dayjs(value) : null}
        onChange={handleChange}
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
        className="min-h-[275px] bg-black text-white"
      />
    </LocalizationProvider>
  );
}
