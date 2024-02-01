import { ReactNode } from 'react';
import {
  Stack,
  Select,
  MenuItem,
  Typography,
  InputLabel,
  FormControl,
} from '@mui/material';
import { SelectChangeEvent } from '@mui/material/Select';

import { LeaseLifecycle } from '@/shared/enums';
import { SubStateType } from '@/components/LeaseLifecycleBar/config';

export type UnitStateFormProps = {
  unitId: string;
  currentState: LeaseLifecycle;
  currentSubState: SubStateType;
  subStateList: SubStateType[];
  onChangeCurrentState(state: LeaseLifecycle): void;
  onChangeCurrentSubState(subState: SubStateType): void;
  children?: ReactNode;
};

export function UnitStateForm({
  unitId,
  currentState,
  currentSubState,
  subStateList,
  onChangeCurrentState,
  onChangeCurrentSubState,
  children,
}: UnitStateFormProps) {
  const handleChangeCurrentState = (e: SelectChangeEvent) => {
    const value = e.target.value as LeaseLifecycle | null;

    if (value === null) {
      return;
    }

    onChangeCurrentState(value);
  };

  const handleChangeCurrentSubState = (e: SelectChangeEvent) => {
    const value = e.target.value as SubStateType | null;

    if (value === null) {
      return;
    }

    onChangeCurrentSubState(value);
  };

  return (
    <Stack
      gap="16px"
      alignItems="center"
      justifyContent="flex-start"
      className="rounded-lg bg-[rgba(255,255,255,0.1)] p-[16px]"
    >
      <Typography fontSize="50px" fontWeight={700} color="white">
        {`Unit ${unitId}`}
      </Typography>

      {children}

      <FormControl fullWidth>
        <InputLabel
          sx={{
            fontSize: '14px',
            fontWeight: 400,
          }}
          id="currentStateSelectLabel"
        >
          State
        </InputLabel>

        <Select
          labelId="currentStateSelectLabel"
          variant="outlined"
          className="!bg-[rgba(255,255,255,0.2)] text-white"
          size="small"
          value={currentState}
          onChange={handleChangeCurrentState}
          MenuProps={{
            slotProps: {
              paper: {
                className: 'bg-black',
              },
            },
          }}
        >
          {Object.keys(LeaseLifecycle).map((item) => (
            <MenuItem value={item} key={item} className="text-white">
              {item}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      {subStateList.length > 0 && (
        <FormControl fullWidth>
          <InputLabel
            sx={{
              fontSize: '14px',
              fontWeight: 400,
            }}
            id="currentStateSelectLabel"
          >
            Sub State
          </InputLabel>
          <Select
            labelId="currentStateSelectLabel"
            variant="outlined"
            className="bg-[rgba(255,255,255,0.2)] text-white"
            size="small"
            value={currentSubState}
            onChange={handleChangeCurrentSubState}
            MenuProps={{
              slotProps: {
                paper: {
                  className: 'bg-black',
                },
              },
            }}
          >
            {subStateList.map((item: string) => (
              <MenuItem value={item} key={item} className="text-white">
                {item}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      )}
    </Stack>
  );
}
