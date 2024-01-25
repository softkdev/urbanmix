import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  Stack,
} from '@mui/material';

import { ConditionReportItem } from '@/shared/interfaces/Project';

import { ConditionReport } from './ConditionReport';

export type ConditionReportAccordionProps = {
  roomType: string;
  conditionReports: ConditionReportItem[];
  onChangeConditionReport(conditionReport: ConditionReportItem): void;
  onChangeImages(images: string[], anchor: HTMLElement | null): void;
};

export function ConditionReportAccordion({
  roomType,
  conditionReports,
  onChangeConditionReport,
  onChangeImages,
}: ConditionReportAccordionProps) {
  return (
    <Accordion className="!m-0 bg-transparent text-white">
      <AccordionSummary
        className="!min-h-[37px]"
        sx={{
          '& .MuiAccordionSummary-content': {
            margin: 0,
            justifyContent: 'center',
            borderRadius: '6px',
            padding: '7px',
            background: '#2C2A38',
          },
        }}
      >
        <Typography variant="caption" color="text.white">
          {roomType}
        </Typography>
      </AccordionSummary>
      <AccordionDetails className="p-0 pt-[5px]">
        <Stack gap="5px">
          {conditionReports.map((conditionReport) => (
            <ConditionReport
              key={conditionReport.name}
              conditionReport={conditionReport}
              onChangeConditionReport={onChangeConditionReport}
              onChangeImages={onChangeImages}
            />
          ))}
        </Stack>
      </AccordionDetails>
    </Accordion>
  );
}
