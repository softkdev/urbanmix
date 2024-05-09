import { useState, useMemo, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { twMerge } from 'tailwind-merge';
import {
  Stack,
  Typography,
  IconButton,
  Tooltip,
  Modal,
  Box,
  Button,
} from '@mui/material';

import { ActionItem, Project, Unit } from '@/shared/interfaces/Project';
import { getActions, getUnitsByProjectId } from '@/shared/data/data_connector';

import AppIcon from '@/components/shared/AppIcon/AppIcon';
import { ProjectCardList } from '@/components/ProjectCard';
import { PortfolioHighlight } from '@/components/Highlights';
import { Table, ITableCell, ITableRow } from '@/components/shared/Table';

import { LeaseLifecycle } from '@/shared/enums';
import { useProjects } from '@/shared/hooks/useProjects';
import { useAuth } from '@/shared/context/AuthProvider';

import { FilterSelect } from '@/components/shared/Selects/FilterSelect';
import { labelsByLeaseLifecycle } from '@/components/LeaseLifecycleBar/LeaseStatusItem';
import { UnitModalContent } from '@/components/ActionModals/units/UnitModalContent';
import { NewProjectModalContent } from '@/components/NewProjectModalContent/NewProjectModalContent';

import { getUnitCntByTypes } from '@/shared/data/firebase/migrate';

function getNumber(num: number | null) {
  return num && !Number.isNaN(num) ? num : 0;
}

const Portfolio = () => {
  const navigate = useNavigate();
  const projects = useProjects();
  const { userData } = useAuth();

  const [viewMode, setViewMode] = useState<'card-list' | 'table'>('card-list');
  const [filters, setFilters] = useState<{
    projectFilter: string[];
    houseFilter: string[];
    unitFilter: string[];
    occupancyFilter: string[];
    statusFilter: string[];
  }>({
    projectFilter: [],
    houseFilter: [],
    unitFilter: [],
    occupancyFilter: [],
    statusFilter: [],
  });
  const [actionItems, setActionItems] = useState<ActionItem[]>([]);
  const [selectedActionId, setSelectedActionId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<'action' | 'project' | null>(
    null
  );
  const [unitsByProjectId, setUnitsByProjectId] = useState<
    Record<string, Unit[]>
  >({});
  const [maxBRs, setMaxBRs] = useState<number>(0);

  useEffect(() => {
    getActions().then((value) => {
      setActionItems(value);
    });
  }, []);

  useEffect(() => {
    projects.forEach((project) => {
      getUnitsByProjectId(project.id).then((value) => {
        const mx = value.reduce(
          (acc, item) => Math.max(acc, item.numBedrooms),
          0
        );

        if (!Number.isNaN(mx)) {
          setMaxBRs((prev) => Math.max(prev, mx));
        }

        setUnitsByProjectId((prev) => {
          return {
            ...prev,
            [project.id]: value,
          };
        });
      });
    });
  }, [projects]);

  const handleClickRow = (id: string) => {
    navigate(id);
  };

  const handleClickActionItem = useCallback((actionId: string) => {
    setSelectedActionId(actionId);
    setIsModalOpen('action');
  }, []);

  const handleCloseModal = () => {
    setIsModalOpen(null);
    setSelectedActionId(null);
  };

  const handleOpenProjectModal = () => {
    setIsModalOpen('project');
    setSelectedActionId(null);
  };

  const handleChangeActionModal = (open: boolean) => {
    if (open === false) {
      setSelectedActionId(null);
    }
    setIsModalOpen('action');
  };

  const filteredProjects = useMemo(
    () =>
      projects.filter((project) => {
        if (filters.projectFilter.length === 0) {
          return true;
        }

        return filters.projectFilter.includes(
          project.buildings[0].type.toLowerCase()
        );
      }),
    [filters, projects]
  );

  const filteredUnits = useMemo(() => {
    const obj: Record<string, Unit[]> = {};

    projects.forEach((project) => {
      if (
        !unitsByProjectId[project.id] ||
        (filters.projectFilter.length > 0 &&
          !filters.projectFilter.includes(
            project.buildings[0].type.toLowerCase()
          ))
      ) {
        obj[project.id] = [];
        return;
      }

      const tempUnits = unitsByProjectId[project.id]
        .filter(
          (unit) =>
            filters.unitFilter.length === 0 ||
            filters.unitFilter.includes(
              `${!Number.isNaN(unit.numBedrooms) ? unit.numBedrooms : 0}`
            )
        )
        .filter(
          (unit) =>
            filters.houseFilter.length === 0 ||
            filters.houseFilter.includes(
              unit.affordable ? 'affordable' : 'market'
            )
        )
        .filter(
          (unit) =>
            filters.occupancyFilter.length === 0 ||
            filters.occupancyFilter.includes(
              unit.currentState === LeaseLifecycle.DONE ? 'occupied' : 'vacant'
            )
        )
        .filter(
          (unit) =>
            filters.statusFilter.length === 0 ||
            filters.statusFilter.includes(
              unit.currentState || LeaseLifecycle.NOTICE
            )
        );

      obj[project.id] = tempUnits;
    });

    return obj;
  }, [filters, projects, unitsByProjectId]);

  const rows: ITableRow[] = useMemo(() => {
    return filteredProjects.map((project) => {
      const units = filteredUnits[project.id];

      const affordableRent = units.reduce(
        (acc, unit) =>
          unit.affordable
            ? {
                sumOfAffordableRent:
                  acc.sumOfAffordableRent + getNumber(unit.actualRent),
                sumOfSQFT: acc.sumOfSQFT + getNumber(unit.sqft),
                units: acc.units + 1,
              }
            : { ...acc },
        { sumOfAffordableRent: 0, sumOfSQFT: 0, units: 0 }
      );
      const marketRent = units.reduce(
        (acc, unit) =>
          !unit.affordable
            ? {
                sumOfMarketRent:
                  acc.sumOfMarketRent + getNumber(unit.marketRent),
                sumOfSQFT: acc.sumOfSQFT + (unit.sqft || 0),
                units: acc.units + 1,
              }
            : { ...acc },
        { sumOfMarketRent: 0, sumOfSQFT: 0, units: 0 }
      );

      return {
        id: `/projects/${project.id}/${project.buildings[0].id}`,
        data: {
          Projects: {
            label: project.name,
          },
          Buildings: {
            label: `${project.buildings.length}`,
          },
          'Affordable Rate Units': {
            label:
              affordableRent.sumOfSQFT > 0
                ? `$${(
                    affordableRent.sumOfAffordableRent /
                    affordableRent.sumOfSQFT
                  ).toFixed(2)}/sqft`
                : '-',
          },
          'Market Rate Units': {
            label:
              marketRent.sumOfSQFT > 0
                ? `$${(
                    marketRent.sumOfMarketRent / marketRent.sumOfSQFT
                  ).toFixed(2)}/sqft`
                : '-',
          },
          Floors: {
            label: `${project.buildings[0].floors || 0}`,
          },
          'Total units': {
            label: `${units.length}`,
          },
        },
      } as ITableRow;
    });
  }, [filteredProjects, filteredUnits]);

  const columns: ITableCell[] = [
    { label: 'Projects' },
    { label: 'Buildings' },
    {
      label: 'Affordable Rate Units',
      children: (
        <Stack direction="row" alignItems="center" gap="4px">
          Affordable Rate Units
          <Tooltip
            title="Avg. price per sqft of affordable units in the portfolio"
            slotProps={{ tooltip: { className: '!max-w-[500px]' } }}
            placement="top"
          >
            <div>
              <AppIcon name="info" fontSize={14} />
            </div>
          </Tooltip>
        </Stack>
      ),
    },
    {
      label: 'Market Rate Units',
      children: (
        <Stack direction="row" alignItems="center" gap="4px">
          Market Rate Units
          <Tooltip
            title="Avg. price per sqft of market units in the portfolio"
            placement="top"
            slotProps={{ tooltip: { className: '!max-w-[500px]' } }}
          >
            <div>
              <AppIcon name="info" fontSize={14} />
            </div>
          </Tooltip>
        </Stack>
      ),
    },
    { label: 'Floors' },
    { label: 'Total units' },
  ];

  const unitTypeObj = useMemo(
    () =>
      Object.fromEntries(
        Array.from(Array(maxBRs).keys()).map((item) =>
          item === 0 ? ['0', 'Studio'] : [`${item}`, `${item} BR`]
        )
      ),
    [maxBRs]
  );

  const filterItems: {
    label: string;
    items: Record<string, string>;
    value: string[];
    onChange: (value: string[]) => void;
  }[] = [
    {
      label: 'Projects',
      items: {
        residential: 'Residential',
        commerical: 'Commercial',
        industrial: 'Industrial',
        retail: 'Retail',
      },
      value: filters.projectFilter,
      onChange: (selected: string[]) => {
        setFilters((oldFilters) => ({
          ...oldFilters,
          projectFilter: selected,
        }));
      },
    },
    {
      label: 'Housing',
      items: {
        market: 'Market',
        affordable: 'Affordable',
        // stabilized: 'Stabilized',
      },
      value: filters.houseFilter,
      onChange: (selected: string[]) => {
        setFilters((oldFilters) => ({
          ...oldFilters,
          houseFilter: selected,
        }));
      },
    },
    {
      label: 'Unit',
      items: unitTypeObj,
      value: filters.unitFilter,
      onChange: (selected: string[]) => {
        setFilters((oldFilters) => ({
          ...oldFilters,
          unitFilter: selected,
        }));
      },
    },
    {
      label: 'Occupancy',
      items: {
        occupied: 'Occupied',
        vacant: 'Vacant',
      },
      value: filters.occupancyFilter,
      onChange: (selected: string[]) => {
        setFilters((oldFilters) => ({
          ...oldFilters,
          occupancyFilter: selected,
        }));
      },
    },
    {
      label: 'Status',
      items: Object.fromEntries(
        Object.values(LeaseLifecycle).map((v) => [v, labelsByLeaseLifecycle[v]])
      ),
      value: filters.statusFilter,
      onChange: (selected: string[]) => {
        setFilters((oldFilters) => ({
          ...oldFilters,
          statusFilter: selected,
        }));
      },
    },
  ];

  const filteredActionItems = useMemo(() => {
    const projectMap = new Map<
      string,
      { project: Project; unitMap: Map<string, Unit> }
    >();

    filteredProjects.forEach((project) => {
      const unitMap = new Map<string, Unit>();

      const units = filteredUnits[project.id];

      units.forEach((unit) => unitMap.set(unit.id, unit));

      projectMap.set(project.id, { project, unitMap });
    });

    return actionItems
      .map((action) => {
        const data = projectMap.get(action.projectId);

        if (!data) {
          return null;
        }

        const unit = data.unitMap.get(action.unitId);

        if (!unit) {
          return null;
        }

        return {
          ...action,
          project: data.project,
        };
      })
      .filter((action) => !!action) as (ActionItem & {
      project: Project;
    })[];
  }, [actionItems, filteredProjects, filteredUnits]);

  const unitSummaries = useMemo(
    () =>
      filteredProjects.map((project) => {
        const units = filteredUnits[project.id];

        const affordableUnits = units.filter((unit) => unit.affordable);
        const marketUnits = units.filter((unit) => !unit.affordable);

        const summariesByType: Record<
          string,
          { units: number; avgMarketPrice: number; avgAffordablePrice: number }
        > = {};

        units.forEach((unit) => {
          const unitType =
            !Number.isNaN(unit.numBedrooms) || unit.numBedrooms
              ? `${unit.numBedrooms}`
              : '0';
          const summary = summariesByType[unitType];

          if (summary) {
            summariesByType[unitType].units = summary.units
              ? summary.units + 1
              : 0;

            if (unit.affordable) {
              summariesByType[unitType].avgAffordablePrice =
                summary.avgAffordablePrice
                  ? summary.avgAffordablePrice + (unit.actualRent || 0)
                  : 0;
            } else {
              summariesByType[unitType].avgMarketPrice = summary.avgMarketPrice
                ? summary.avgMarketPrice + (unit.marketRent || 0)
                : 0;
            }
          } else {
            summariesByType[unitType] = {
              units: 1,
              avgMarketPrice: !unit.affordable ? unit.marketRent || 0 : 0,
              avgAffordablePrice: unit.affordable ? unit.actualRent || 0 : 0,
            };
          }
        });

        return {
          summariesByType,
          unitCnt: {
            [LeaseLifecycle.NOTICE]: getUnitCntByTypes(
              units,
              LeaseLifecycle.NOTICE
            ),
            [LeaseLifecycle.INSPECT]: getUnitCntByTypes(
              units,
              LeaseLifecycle.INSPECT
            ),
            [LeaseLifecycle.LEASE]: getUnitCntByTypes(
              units,
              LeaseLifecycle.LEASE
            ),
            [LeaseLifecycle.TURNOVER]: getUnitCntByTypes(
              units,
              LeaseLifecycle.TURNOVER
            ),
            [LeaseLifecycle.DONE]: getUnitCntByTypes(
              units,
              LeaseLifecycle.DONE
            ),
          },
          affordableRent: {
            units: affordableUnits.length,
            sumOfAffordableRent: affordableUnits.reduce(
              (acc, unit) => acc + (unit.actualRent || 0),
              0
            ),
            sumOfSQFT: affordableUnits.reduce(
              (acc, unit) => acc + (unit.sqft || 0),
              0
            ),
          },
          marketRent: {
            units: marketUnits.length,
            sumOfMarketRent: marketUnits.reduce(
              (acc, unit) => acc + (unit.actualRent || 0),
              0
            ),
            sumOfSQFT: marketUnits.reduce(
              (acc, unit) => acc + (unit.sqft || 0),
              0
            ),
          },
        };
      }),
    [filteredProjects, filteredUnits]
  );

  return (
    <Stack gap="16px" className="w-full min-w-[470px] p-24">
      <Typography variant="h4" className="text-stone-200">
        Porfolio
      </Typography>

      <Stack direction="row" gap="16px" alignItems="center">
        {filterItems.map((filter) => (
          <FilterSelect
            key={filter.label}
            label={filter.label}
            items={filter.items}
            selected={filter.value}
            onSelect={filter.onChange}
          />
        ))}
      </Stack>

      <PortfolioHighlight
        unitSummaries={unitSummaries}
        actions={filteredActionItems}
        onClickActionItem={handleClickActionItem}
      />

      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        gap="24px"
      >
        <Stack direction="row" alignItems="center" gap="24px">
          <Typography
            variant="caption"
            className="whitespace-nowrap text-stone-200"
          >
            {filteredProjects.length} results
          </Typography>

          {userData?.isDev && (
            <Button
              onClick={handleOpenProjectModal}
              variant="outlined"
              className="rounded-lg bg-primary"
              type="submit"
              size="small"
            >
              + Add Building
            </Button>
          )}
        </Stack>

        <Stack direction="row" alignItems="center" gap="8px">
          <IconButton onClick={() => setViewMode('card-list')}>
            <AppIcon
              name="grid"
              className={twMerge([
                viewMode === 'card-list' ? 'text-pink-600' : 'text-stone-200',
              ])}
              width={24}
            />
          </IconButton>
          <IconButton onClick={() => setViewMode('table')}>
            <AppIcon
              name="menu"
              className={twMerge([
                viewMode === 'table' ? 'text-pink-600' : 'text-stone-200',
              ])}
              width={24}
            />
          </IconButton>
        </Stack>
      </Stack>

      {viewMode === 'table' ? (
        <Table rows={rows} columns={columns} onClickRow={handleClickRow} />
      ) : (
        <ProjectCardList
          projects={filteredProjects}
          statusFilter={filters.statusFilter}
        />
      )}

      <Modal open={!!isModalOpen} onClose={handleCloseModal}>
        <Box
          component="div"
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-[10px] border border-stone-200 border-opacity-[0.15] shadow outline-none"
        >
          {isModalOpen === 'action' && selectedActionId ? (
            <UnitModalContent
              readonly
              actionId={selectedActionId}
              onChangeModalOpen={handleChangeActionModal}
              onSaveAction={() => {
                return new Promise((resolve) => {
                  resolve();
                });
              }}
              onSaveInspection={() => {}}
              onIgnoreActions={() => {}}
              onReinspectionAction={() => {}}
              onNewInspectionAction={() => {}}
              onNewMakeReadyAction={() => {}}
              onSetNewTenant={() => {}}
            />
          ) : null}
          {isModalOpen === 'project' && (
            <NewProjectModalContent onClose={handleCloseModal} />
          )}
        </Box>
      </Modal>
    </Stack>
  );
};

export default Portfolio;
