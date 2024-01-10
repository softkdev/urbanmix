import { LeaseLifecycle } from '@/shared/enums';
import { InputLabel, MenuItem, Select, Typography } from '@mui/material';
import { useState } from 'react';

const UnitPage = () => {
  const [selectedUnit, setSelectedUnit] = useState<string>(LeaseLifecycle.DONE);
  const [selectedSubState, setSelectedSubState] = useState<string>('move-out');
  return (
    <div className="px-13">
      <Typography fontSize="50px" fontWeight={700} color="white">
        Unit 5A
      </Typography>
      <div>
        <form>
          <div className="grid max-w-[400px] grid-cols-3 items-center gap-y-27">
            <InputLabel
              sx={{
                fontSize: '14px',
                fontWeight: 400,
              }}
              id="currentState"
            >
              Current State
            </InputLabel>
            <div className="col-span-2">
              <Select
                sx={{
                  width: '300px',
                  bgcolor: '#D9D9D9',
                  color: 'black',
                }}
                size="small"
                value={selectedUnit}
                id="currentState"
                onChange={(e) => setSelectedUnit(e.target.value)}
              >
                {Object.keys(LeaseLifecycle).map((item) => (
                  <MenuItem value={item} key={item}>
                    {item}
                  </MenuItem>
                ))}
              </Select>
            </div>
            <InputLabel
              sx={{
                fontSize: '14px',
                fontWeight: 400,
              }}
              id="currentSubState"
            >
              Current SubState
            </InputLabel>
            <div className="col-span-2">
              <Select
                sx={{
                  width: '300px',
                  bgcolor: '#D9D9D9',
                  color: 'black',
                }}
                size="small"
                value={selectedSubState}
                id="currentSubState"
                onChange={(e) => setSelectedSubState(e.target.value)}
              >
                <MenuItem value="move-out">Schedule move-out</MenuItem>
              </Select>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UnitPage;
