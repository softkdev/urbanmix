import { ReactNode } from 'react';
import { Accordion, AccordionSummary, AccordionDetails } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

import { iconTypes } from '@/components/shared/AppIcon/AppIcon';
import { ActionItemCategory } from '@/shared/interfaces/Project';

export const borderColorClassByCategory: Record<ActionItemCategory, string> = {
  inspect: 'border-rose-400',
  makeReady: 'border-orange-300',
  lease: 'border-emerald-200',
  general: 'border-gray-400',
};

export const bgColorClassByCategory: Record<ActionItemCategory, string> = {
  inspect: 'bg-rose-400',
  makeReady: 'bg-orange-300',
  lease: 'bg-emerald-200',
  general: 'bg-gray-400',
};

export const iconNamesByCategory: Record<
  ActionItemCategory,
  keyof typeof iconTypes
> = {
  inspect: 'eye',
  makeReady: 'tool',
  lease: 'key',
  general: 'emailMarkAsUnread',
};

export const labelByCategory: Record<ActionItemCategory, string> = {
  inspect: 'Inspect',
  makeReady: 'Make Ready',
  lease: 'Lease',
  general: 'General',
};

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
    <Accordion
      defaultExpanded={defaultExpanded}
      className="!m-0 bg-transparent"
    >
      <AccordionSummary
        className="!m-0 !min-h-0 rounded-md border-b border-neutral-800 bg-white/10 !px-24 !py-8 text-white"
        expandIcon={<ExpandMoreIcon className="text-white" />}
        sx={{ '& .MuiAccordionSummary-content': { margin: '0 !important' } }}
      >
        {summary}
      </AccordionSummary>
      <AccordionDetails className="px-0">{details}</AccordionDetails>
    </Accordion>
  );
}
