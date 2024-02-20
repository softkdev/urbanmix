import { useState } from 'react';
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  Stack,
  Modal,
  IconButton,
  Button,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ClearIcon from '@mui/icons-material/Clear';

import { ConditionReportItem } from '@/shared/interfaces/ProjectV2';

import { Picture } from '@/components/shared/Icons/Picture';
import { ConditionIcon } from './ConditionIcon';

export type ConditionReportItemAccordionProps = {
  conditionReport: ConditionReportItem;
};

export function ConditionReportItemAccordion({
  conditionReport,
}: ConditionReportItemAccordionProps) {
  const [image, setImage] = useState<{ note: string; image: string } | null>(
    null
  );

  const handleSetNote = (value: { note: string; image: string }) => {
    setImage(value);
  };

  const handleCloseNote = () => {
    setImage(null);
  };

  return (
    <>
      <Accordion className="!m-0 rounded-[6px] bg-[#2C2A38] text-white">
        <AccordionSummary
          expandIcon={<ExpandMoreIcon className="text-[#9099BF]" />}
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '8.5px 12px',
            minHeight: '37px !important',
            '& .MuiAccordionSummary-content': {
              margin: '0 !important',
            },
          }}
        >
          <Typography variant="caption" className="flex-1 text-white">
            {conditionReport.name}
          </Typography>

          <Stack
            className="w-[144px] pl-[24px]"
            alignItems="flex-start"
            justifyContent="center"
          >
            <ConditionIcon
              variant={
                conditionReport.condition === true
                  ? 'good'
                  : conditionReport.condition === false
                    ? 'bad'
                    : 'noCondition'
              }
            />
          </Stack>
          <Stack
            gap="8px"
            direction="row"
            alignItems="center"
            className="w-[280px]"
          >
            {conditionReport.images.length > 0 ? (
              <>
                <Picture
                  className="text-[20px] text-white"
                  viewBox="0 0 20 20"
                />
                <Typography variant="caption2" className="text-white">
                  {conditionReport.images.length} file attached
                </Typography>{' '}
              </>
            ) : null}
          </Stack>
        </AccordionSummary>
        <AccordionDetails className="flex justify-end p-0 pt-[5px]">
          <Stack gap="5px" className="mr-[42px] w-[272px]">
            {conditionReport.images
              .map((imageItem, index) => ({
                key: `${imageItem.note || ''} ${index}`,
                image: imageItem,
              }))
              .map((item) => (
                <Stack direction="row" gap="9px" key={item.key}>
                  <Button
                    onClick={() => handleSetNote(item.image)}
                    className="h-[37px] min-w-[55px] p-0"
                  >
                    <img
                      src={item.image.image}
                      alt="Not found"
                      className="h-[37px] w-[55px] rounded-[4px] hover:border-[2px] hover:border-[#9099BF]"
                    />
                  </Button>

                  <Typography variant="caption2" className="text-white">
                    {item.image.note || ''}
                  </Typography>
                </Stack>
              ))}
          </Stack>
        </AccordionDetails>
      </Accordion>

      <Modal open={Boolean(image)}>
        <Stack
          direction="row"
          gap="24px"
          className="-translation absolute left-1/2 top-1/2 w-[80%] -translate-x-1/2 -translate-y-1/2 items-start rounded-[30px] border border-primary bg-black p-[32px]"
        >
          {image ? (
            <>
              <img src={image.image || ''} className="w-2/3" />
              <Typography variant="body1" className="w-[25%] text-white">
                {image.note}
              </Typography>
              <IconButton onClick={handleCloseNote}>
                <ClearIcon className="font-[30px] text-white" />
              </IconButton>
            </>
          ) : null}
        </Stack>
      </Modal>
    </>
  );
}
