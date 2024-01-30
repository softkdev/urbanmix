import { Stack, IconButton } from '@mui/material';

import ThumbUpOffAltIcon from '@mui/icons-material/ThumbUpOffAlt';
import ThumbDownOffAltIcon from '@mui/icons-material/ThumbDownOffAlt';

export type VoteButtonsProps = {
  vote: boolean;
  onChange(vote: boolean): void;
};

export function VoteButtons({ vote, onChange }: VoteButtonsProps) {
  const handleClickThumbUp = () => {
    if (vote) {
      onChange(false);
    } else {
      onChange(true);
    }
  };

  const handleClickThumbDown = () => {
    if (vote) {
      onChange(false);
    } else {
      onChange(true);
    }
  };

  return (
    <Stack direction="row" alignItems="center" gap="12px">
      <IconButton onClick={handleClickThumbUp} className="p-0">
        <ThumbUpOffAltIcon
          sx={{ color: vote ? 'white' : '#9099BF', fontSize: '18px' }}
        />
      </IconButton>
      <IconButton onClick={handleClickThumbDown} className="p-0">
        <ThumbDownOffAltIcon
          sx={{ color: !vote ? 'white' : '#9099BF', fontSize: '18px' }}
        />
      </IconButton>
    </Stack>
  );
}
