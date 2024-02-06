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
        sx={{
          '& .MuiDayCalendar-weekDayLabel': {
            color: '#3E3B4F',
          },
          '& .MuiPickersSlideTransition-root': {
            minHeight: '200px',
          },
        }}
        className="h-[300px] bg-black text-white"
      />
    </LocalizationProvider>
  );
}
