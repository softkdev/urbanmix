import { ReactNode, useEffect, useRef, useState, useCallback } from 'react';
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Stack,
} from '@mui/material';

import { LeaseLifecycle } from '@/shared/enums';

import LeaseStatusItem from './LeaseStatusItem';

type AccordionLeaseLifecycleBarProps = {
  details: Record<LeaseLifecycle, ReactNode>;
  onChange?(value: LeaseLifecycle): void;
};

const AccordionLeaseLifecycleBar = ({
  details,
  onChange,
}: AccordionLeaseLifecycleBarProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const [scrollbar, setScrollbar] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<LeaseLifecycle>();

  const handleSelectFilter = useCallback(
    (selected: LeaseLifecycle) => {
      setSelectedFilter(selected);

      if (onChange) {
        onChange(selected);
      }
    },
    [onChange]
  );

  useEffect(() => {
    const elem = ref.current;

    if (elem) {
      new ResizeObserver(() => {
        if (elem?.offsetHeight >= window.innerHeight - 600) {
          setScrollbar(true);
        } else {
          setScrollbar(false);
        }
      }).observe(elem);
    }
  }, []);

  return (
    <div className="relative z-[1000] bg-black shadow-super-dark">
      <div className="absolute top-1 -z-[1] flex h-[99%] w-26 justify-center rounded-full bg-tuna">
        <div className="-ml-1 h-full w-3 bg-kimberly-2" />
      </div>

      <Stack
        ref={ref}
        className={`max-h-[calc(100vh-600px)] ${
          scrollbar ? 'overflow-auto' : 'overflow-hidden'
        }`}
      >
        {...Object.values(LeaseLifecycle).map((v) => (
          <Accordion
            key={v}
            square
            elevation={0}
            className="relative !m-0 !mt-[20px] bg-transparent first:!mt-0"
          >
            <AccordionSummary
              className="!min-h-[24px] w-[200px]"
              sx={{
                '& > .MuiAccordionSummary-content': {
                  margin: '0 !important',
                  background: 'transparent',
                },
              }}
            >
              <LeaseStatusItem
                key={v}
                onClick={handleSelectFilter}
                selected={selectedFilter}
                variant={v}
              />
            </AccordionSummary>
            <AccordionDetails className="-mb-[12px] -mt-[24px] p-0">
              {details[v]}
            </AccordionDetails>
          </Accordion>
        ))}
      </Stack>
    </div>
  );
};

export default AccordionLeaseLifecycleBar;
