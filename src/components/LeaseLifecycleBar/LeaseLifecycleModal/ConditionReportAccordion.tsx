import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  Stack,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

import { ConditionReportItem } from '@/shared/interfaces/Project';

import { ConditionReportItemAccordion } from './ConditionReportItemAccordion';
import { ConditionStatistics } from './ConditionStatistics';

export type ConditionReportAccordionProps = {
  roomType: string;
  conditionReports: ConditionReportItem[];
};

export function ConditionReportAccordion({
  roomType,
  conditionReports,
}: ConditionReportAccordionProps) {
  return (
    <Accordion className="!m-0 bg-transparent text-white">
      <AccordionSummary
        expandIcon={<ExpandMoreIcon className="text-primary" />}
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          borderRadius: '6px',
          padding: '8.5px 12px',
          background: '#2C2A38',
          minHeight: '37px !important',
          '& .MuiAccordionSummary-content': {
            margin: '0 !important',
          },
        }}
      >
        <Typography variant="caption" className="flex-1 text-primary">
          {roomType}
        </Typography>

        <ConditionStatistics items={conditionReports} />
      </AccordionSummary>
      <AccordionDetails className="p-0 pt-[5px]">
        <Stack gap="5px">
          <Stack
            direction="row"
            alignItems="center"
            className="px-[14px] py-[4px]"
          >
            <Typography variant="caption2" className="flex-1 text-[#838098]">
              Elements
            </Typography>
            <Typography variant="caption2" className="w-[130px] text-[#838098]">
              Condition
            </Typography>
            <Typography variant="caption2" className="w-[300px] text-[#838098]">
              Notes
            </Typography>
          </Stack>

          {conditionReports.map((conditionReport, index) => (
            <ConditionReportItemAccordion
              key={conditionReport.id ? conditionReport.id : index}
              conditionReport={conditionReport}
            />
          ))}
        </Stack>
      </AccordionDetails>
    </Accordion>
  );
}
