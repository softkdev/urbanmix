import { ChangeEvent, useState, useEffect, MouseEvent } from 'react';
import { useDebounce } from 'use-debounce';
import {
  Tooltip,
  Stack,
  Typography,
  InputBase,
  IconButton,
} from '@mui/material';

import {
  LinkedCameraOutlined,
  DeleteOutline,
  ChevronRightOutlined,
} from '@mui/icons-material';

import { ConditionReportItem } from '@/shared/interfaces/Project';
import { VoteButtons } from '@/components/shared/VoteButtons/VoteButtons';

export type ConditionReportProps = {
  conditionReport: ConditionReportItem;
  onChangeConditionReport(conditionReport: ConditionReportItem): void;
  onChangeImages(images: string[], anchor: HTMLElement | null): void;
};

export function ConditionReport({
  conditionReport,
  onChangeConditionReport,
  onChangeImages,
}: ConditionReportProps) {
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);

  const [amount, setAmount] = useState<number>(conditionReport.amount || 0);
  const [note, setNote] = useState<string>(
    conditionReport.notes.length > 0 ? conditionReport.notes[0] : ''
  );

  const [debouncedAmount] = useDebounce(amount, 500);
  const [debouncedNote] = useDebounce(note, 500);

  useEffect(() => {
    onChangeConditionReport({
      ...conditionReport,
      amount: debouncedAmount,
    });
  }, [conditionReport, debouncedAmount, onChangeConditionReport]);

  useEffect(() => {
    onChangeConditionReport({
      ...conditionReport,
      notes: [debouncedNote.trim()],
    });
  }, [conditionReport, debouncedNote, onChangeConditionReport]);

  const handleChangeAmount = (e: ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;

    if (value.trim() === '') {
      return;
    }

    if (Number.isNaN(parseInt(value, 10))) {
      return;
    }

    setAmount(parseInt(value, 10));
  };

  const handleChangeNotes = (e: ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;

    setNote(value);
  };

  const handleClickCameraIcon = (event: MouseEvent<HTMLButtonElement>) => {
    if (!anchorEl) {
      onChangeImages(conditionReport.images, event.currentTarget);
      setAnchorEl(event.currentTarget);
    } else {
      onChangeImages([], null);
      setAnchorEl(null);
    }
  };

  const handleChangeCondition = (vote: boolean) => {
    onChangeConditionReport({
      ...conditionReport,
      condition: vote,
    });
  };

  const handleRemove = () => {
    if (
      // eslint-disable-next-line no-alert
      !window.confirm('Are you sure to remove notes and images?')
    ) {
      return;
    }

    setNote('');

    onChangeConditionReport({
      ...conditionReport,
      notes: [],
      images: [],
    });
  };

  return (
    <Stack
      direction="row"
      alignItems="center"
      gap="12px"
      className="min-h-[37px] rounded-[6px] bg-[#22212C]"
    >
      <Tooltip title={conditionReport.name}>
        <Typography
          variant="caption2"
          color="text.white"
          className="min-w-[70px] truncate px-[8px]"
          component="div"
        >
          {conditionReport.name}
        </Typography>
      </Tooltip>
      <InputBase
        type="number"
        className="min-w-[51px] rounded-[9px] bg-black p-[5px] text-[12px] text-white"
        slotProps={{
          input: {
            className: 'p-0',
            min: 0,
          },
        }}
        value={amount}
        onChange={handleChangeAmount}
      />
      <VoteButtons
        vote={conditionReport.condition}
        onChange={handleChangeCondition}
      />
      <IconButton onClick={handleRemove} className="p-0">
        <DeleteOutline sx={{ color: '#9099BF', fontSize: '18px' }} />
      </IconButton>
      <InputBase
        className="min-w-[51px] rounded-[9px] bg-black p-[5px] text-[12px] text-white"
        slotProps={{
          input: {
            className: 'p-0',
          },
        }}
        value={note}
        onChange={handleChangeNotes}
      />
      <IconButton onClick={handleClickCameraIcon} className="p-0">
        <LinkedCameraOutlined sx={{ color: '#9099BF', fontSize: '18px' }} />
        <ChevronRightOutlined sx={{ color: '#9099BF', fontSize: '18px' }} />
      </IconButton>
    </Stack>
  );
}
