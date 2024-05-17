import { ReactNode } from 'react';
import { Accordion, AccordionSummary, AccordionDetails } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

export type TodoAccordionProps = {
  defaultExpanded?: boolean;
  summary: ReactNode;
  details: ReactNode;
};

export function TodoAccordion({
  defaultExpanded,
  summary,
  details,
}: TodoAccordionProps) {
  return (
    <Accordion defaultExpanded={defaultExpanded}>
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        {summary}
      </AccordionSummary>
      <AccordionDetails>{details}</AccordionDetails>
    </Accordion>
  );
}
