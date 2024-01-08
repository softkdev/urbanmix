import { useEffect, useMemo, useState, useRef, useCallback } from 'react';

import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Stack,
} from '@mui/material';

import {
  LeaseLifecycle,
  NoticeSubState,
  InspectSubState,
  TurnoverSubState,
  LeaseSubState,
} from '@/shared/enums';

import LeaseLifecycleTable from './LeaseLifecycleTable/LeaseLifecycleTable';
import LeaseStatusItem, {
  bgColorsByLeaseLifecycle,
  colorsByLeaseLifecycle,
} from './LeaseStatusItem';
import SubMenuItem from './SubMenuItem';

import { config } from './config';
import { TableColors } from './LeaseLifecycleTable/types';

const statusBgColors: Record<LeaseLifecycle, string> = {
  NOTICE: '#999999',
  INSPECT: '#46112D',
  TURNOVER: '#7C5F0E',
  LEASE: '#2D582C',
  DONE: '#999999',
};

const bgColors: Record<LeaseLifecycle, string> = {
  NOTICE: '#4D4D54',
  INSPECT: '#8E215C ',
  TURNOVER: '#AF8714',
  LEASE: 'rgba(113, 220, 109, 0.60)',
  DONE: 'rgba(255, 255, 255, 0.80)',
};

type AccordionLeaseLifecycleBarProps = {
  onClickMenu?(
    menu: LeaseLifecycle | undefined,
    subMenu?:
      | NoticeSubState
      | InspectSubState
      | TurnoverSubState
      | LeaseSubState
  ): void;
  rowsByMenu: Record<
    | NoticeSubState
    | InspectSubState
    | TurnoverSubState
    | LeaseSubState
    | LeaseLifecycle,
    Record<string, string | string[] | boolean | number | Date>[]
  >;
};

const AccordionLeaseLifecycleBar = ({
  onClickMenu,
  rowsByMenu,
}: AccordionLeaseLifecycleBarProps) => {
  const ref = useRef<HTMLDivElement>(null);

  const [scrollbar, setScrollbar] = useState(false);
  const [selectedFilters, setSelectedFilters] = useState<LeaseLifecycle[]>([]);
  const [selectedSubMenu, setSelectedSubMenu] = useState<
    NoticeSubState | InspectSubState | TurnoverSubState | LeaseSubState | null
  >(null);

  const handleSelectFilter = useCallback(
    (
      menu: LeaseLifecycle,
      subMenu?:
        | NoticeSubState
        | InspectSubState
        | TurnoverSubState
        | LeaseSubState
    ) => {
      if (subMenu) {
        setSelectedSubMenu((prev) => (prev === subMenu ? null : subMenu));
      } else {
        setSelectedSubMenu(null);

        const exists = selectedFilters.find((item) => item === menu);

        if (exists) {
          setSelectedFilters((_prev) => [
            ..._prev.filter((item) => item !== menu),
          ]);

          if (onClickMenu) {
            onClickMenu(undefined);
          }
        } else {
          setSelectedFilters((_prev) => [..._prev, menu]);

          if (onClickMenu) {
            onClickMenu(menu);
          }
        }
      }
    },
    [onClickMenu, selectedFilters]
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

  const colorsMap = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(LeaseLifecycle).map(([key, value]) => [
          key,
          {
            main: colorsByLeaseLifecycle[value],
            action: statusBgColors[value],
            splitor: 'rgba(256, 256, 256, 0.3)',
            background: bgColors[value],
            headerBackground: bgColorsByLeaseLifecycle[value],
          } as TableColors,
        ])
      ),
    []
  );

  return (
    <div className="relative z-[1000]">
      <div className="absolute top-1 -z-[1] flex h-[99%] w-26 justify-center rounded-full bg-tuna">
        <div className="-ml-1 h-full w-3 bg-kimberly-2" />
      </div>

      <Stack
        ref={ref}
        className={`max-h-[calc(100vh-400px)] ${
          scrollbar ? 'overflow-y-auto overflow-x-hidden' : 'overflow-hidden'
        }`}
      >
        {config.steps.map((step) => (
          <Accordion
            key={step.id}
            square
            expanded={!!selectedFilters.find((item) => item === step.id)}
            elevation={0}
            className="relative !m-0 !mt-[20px] bg-transparent first:!mt-0"
          >
            <AccordionSummary
              className="!min-h-[24px] w-[220px]"
              sx={{
                '& > .MuiAccordionSummary-content': {
                  margin: '0 !important',
                  background: 'transparent',
                },
              }}
            >
              <LeaseStatusItem
                onClick={handleSelectFilter}
                selected={!!selectedFilters.find((item) => item === step.id)}
                variant={step.id}
              />
            </AccordionSummary>

            <AccordionDetails className="relative flex items-start justify-start p-0">
              <Stack className="min-w-[220px]">
                {step.subStep.map((subStep) => (
                  <Accordion
                    key={subStep.id}
                    square
                    expanded={selectedSubMenu === subStep.id}
                    elevation={0}
                    className="!m-0 !mt-[12px] bg-transparent first:!mt-0"
                  >
                    <AccordionSummary
                      className="!min-h-[24px] w-[220px]"
                      sx={{
                        '& > .MuiAccordionSummary-content': {
                          margin: '0 !important',
                          background: 'transparent',
                        },
                      }}
                    >
                      <SubMenuItem
                        onClick={handleSelectFilter}
                        value={subStep.id}
                        variant={step.id}
                      />
                    </AccordionSummary>

                    <AccordionDetails className="flex items-start justify-start p-0 pl-[220px]">
                      {selectedSubMenu ? (
                        <LeaseLifecycleTable
                          colors={colorsMap[step.id]}
                          columns={subStep.columns}
                          actionColumnIds={subStep.actionColumnIds}
                          rows={rowsByMenu[subStep.id]}
                          emphasizeAction
                        />
                      ) : null}
                    </AccordionDetails>
                  </Accordion>
                ))}
              </Stack>
              {!selectedSubMenu && (
                <LeaseLifecycleTable
                  colors={{
                    ...colorsMap[step.id],
                    background: '#4A4E6B',
                  }}
                  columns={config.columns}
                  actionColumnIds={config.actionColumnIds}
                  rows={rowsByMenu[step.id]}
                />
              )}
            </AccordionDetails>
          </Accordion>
        ))}
      </Stack>
    </div>
  );
};

export default AccordionLeaseLifecycleBar;
