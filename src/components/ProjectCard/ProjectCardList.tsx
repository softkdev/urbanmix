import { useState, useEffect, useMemo, useRef, useCallback } from 'react';

import { Stack } from '@mui/material';

import { Project, ActionItem } from '@/shared/interfaces/Project';
import { LeaseLifecycle } from '@/shared/enums';

import { getActions } from '@/shared/data/data_connector';

import { ProjectCard } from './ProjectCard';

export function getStats(
  unitCnt: Record<LeaseLifecycle, Record<string, number>>
): Record<
  LeaseLifecycle,
  {
    units: number;
    percentage: number;
  }
> {
  let totalUnits = 0;
  const stats: Record<string, number> = {};

  Object.values(LeaseLifecycle).forEach((v) => {
    const units = Object.values(unitCnt[v]).reduce(
      (acc, item) => acc + item,
      0
    );

    totalUnits += units;

    stats[v] = units;
  });

  return Object.fromEntries(
    Object.entries(stats).map(([key, value]) => {
      return [
        key,
        {
          units: value,
          percentage: totalUnits > 0 ? value / totalUnits : 0,
        },
      ];
    })
  ) as Record<LeaseLifecycle, { units: number; percentage: number }>;
}

const CARD_MIN_WIDTH = 318;
const PADDING = 16;

export type ProjectCardListProps = {
  projects: Project[];
  statusFilter: string[];
};

export function ProjectCardList({
  projects,
  statusFilter,
}: ProjectCardListProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState<number>(CARD_MIN_WIDTH);
  const [actionItems, setActionItems] = useState<ActionItem[]>([]);

  useEffect(() => {
    getActions().then((value) => {
      setActionItems(value);
    });
  }, []);

  const handleResize = useCallback(() => {
    if (!ref.current) {
      return;
    }

    const rect = ref.current.getBoundingClientRect();

    const curWidth = rect.width;
    const cardNum = Math.floor(
      (curWidth + PADDING) / (CARD_MIN_WIDTH + PADDING)
    );

    setWidth((curWidth - (cardNum - 1) * PADDING) / cardNum);
  }, []);

  useEffect(() => {
    if (ref.current) {
      const elem = ref.current;

      new ResizeObserver(() => {
        handleResize();
      }).observe(elem);
    }
  }, [handleResize]);

  const actionsByProjectId = useMemo(() => {
    const obj: Record<string, ActionItem[]> = {};

    actionItems.forEach((actionItem) => {
      if (actionItem.status !== 'active') {
        return;
      }

      if (obj[actionItem.projectId] !== undefined) {
        const arr = obj[actionItem.projectId];
        arr.push(actionItem);
      } else {
        obj[actionItem.projectId] = [actionItem];
      }
    });

    return obj;
  }, [actionItems]);

  return (
    <Stack
      direction="row"
      gap="16px"
      className="flex-wrap justify-start"
      ref={ref}
    >
      {projects.map((project) => (
        <ProjectCard
          hasActiveAction={
            actionsByProjectId[project.id]
              ? actionsByProjectId[project.id].length > 0
              : false
          }
          key={project.id}
          projectId={project.id}
          buildingId={project.buildings[0].id}
          name={project.name}
          address={project.address}
          building={project.buildings[0]}
          stats={getStats(project.buildings[0].unitSummary.unitCnt)}
          width={width}
          statusFilter={statusFilter}
        />
      ))}
    </Stack>
  );
}
