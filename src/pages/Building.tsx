import { useEffect, useCallback, useState, useContext, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { twMerge } from 'tailwind-merge';

import {
  Button,
  Popover,
  Stack,
  Breadcrumbs,
  Link as MLink,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';

import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ArrowRightAltIcon from '@mui/icons-material/ArrowRightAlt';
import SaveAsOutlinedIcon from '@mui/icons-material/SaveAsOutlined';

import { useAlert } from '@/contexts/Alert/AlertContext';

import {
  PortfolioFilterBar,
  PortfolioHighlight,
} from '@/components/PortfolioHighlights';
import {
  SubStateType,
  subStateMap,
} from '@/components/LeaseLifecycleBar/config';
import BuildingModel from '@/components/BuildingModel/BuildingModel';
import { UnitsTable } from '@/components/UnitsOverviewCard/UnitsTable';
import { UnitStateForm } from '@/components/UnitStateForm/UnitStateForm';
import { PortfolioFilterItem } from '@/components/PortfolioHighlights/PortfolioFilterBar';

import { useAuth } from '@/shared/context/AuthProvider';
import { Project, Unit } from '@/shared/interfaces/Project';
import { AppContextProvider } from '@/shared/context/AppContextProvider';
import { useUIContext, useLoading } from '@/shared/context/UIContextProvider';
import {
  getProjectById,
  getUnitsByProjectId,
  saveUnit,
} from '@/shared/data/data_connector';
import { LeaseLifecycle } from '@/shared/enums';

const filterItems: PortfolioFilterItem[] = [
  {
    type: 'Unit',
    list: ['Residential', 'Commercial', 'Industrial', 'Retail'],
  },
  {
    type: 'Occupancy',
    list: ['Residential', 'Commercial', 'Industrial', 'Retail'],
  },
  {
    type: 'Status',
    list: ['Residential', 'Commercial', 'Industrial', 'Retail'],
  },
];

export default function Building() {
  const { projectId, buildingId } = useParams<{
    projectId: string;
    buildingId: string;
  }>();
  const { setLeaseLifecycle } = useUIContext();
  const { setLastSelectedProjectPage } = useContext(AppContextProvider);
  const { createLoading } = useLoading();
  const { showAlert } = useAlert();
  const { userData } = useAuth();

  const [project, setProject] = useState<Project | null>(null);
  const [units, setUnits] = useState<Unit[]>([]);
  const [isExpanded, setIsExpanded] = useState(false);

  const [selectedUnitIdsMap, setSelectedUnitIdsMap] = useState<
    Record<string, boolean>
  >({});

  const [anchor, setAnchor] = useState<{
    element: HTMLElement;
    unit: Unit;
    currentState: LeaseLifecycle;
    currentSubState: SubStateType;
  } | null>(null);

  useEffect(() => {
    if (projectId) {
      setLastSelectedProjectPage(projectId);
    }
  }, [projectId, setLastSelectedProjectPage]);

  useEffect(() => {
    if (projectId) {
      const loader = createLoading();

      loader.startLoading({ title: 'Loading Project from db...' });

      getProjectById(projectId).then((value) => {
        if (value && value.buildings.length > 0) {
          setProject(value);
        } else {
          showAlert('Building not exists!', 'error');
        }

        loader.stopLoading();
      });
    } else {
      showAlert(
        'There is something wrong, please check your connectivity!',
        'error'
      );
    }
  }, [
    projectId,
    buildingId,
    showAlert,
    createLoading,
    setLastSelectedProjectPage,
  ]);

  useEffect(() => {
    if (projectId) {
      const loader = createLoading();

      loader.startLoading({ title: 'Loading Units from db...' });

      getUnitsByProjectId(projectId).then((_units) => {
        setUnits(_units);
        loader.stopLoading();
      });
    } else {
      showAlert(
        'There is something wrong, please check your connectivity!',
        'error'
      );
    }
  }, [
    projectId,
    buildingId,
    showAlert,
    createLoading,
    setLastSelectedProjectPage,
  ]);

  const handleClickUnit = useCallback((unitId: string) => {
    setSelectedUnitIdsMap((prev) => {
      if (prev[unitId]) {
        return {
          ...prev,
          [unitId]: false,
        };
      }

      return {
        ...prev,
        [unitId]: true,
      };
    });
  }, []);

  const handleChangeUnitStatus = useCallback(
    async (
      unitId: string,
      newState: LeaseLifecycle,
      newSubState?: SubStateType
    ) => {
      if (!project) {
        return;
      }

      const selectedUnitIndex = units.findIndex((unit) => unit.id === unitId);

      if (selectedUnitIndex === -1) {
        return;
      }

      const loader = createLoading();

      loader.startLoading({ title: 'Saving Unit State...' });

      const selectedUnit = units[selectedUnitIndex];

      const newUnit: Unit = {
        ...selectedUnit,
        currentState: newState,
        currentSubState:
          newSubState ||
          (Object.values(subStateMap[newState])[0] as SubStateType),
      };

      setUnits([...units.map((unit) => (unit.id === unitId ? newUnit : unit))]);
      const result = await saveUnit(project.id, newUnit);

      loader.stopLoading();

      if (!result) {
        showAlert('Error at Updating Unit', 'error');
      }
    },
    [createLoading, project, showAlert, units]
  );

  const handleClosePopover = () => {
    setAnchor(null);
  };

  useEffect(() => {
    setLeaseLifecycle({ mode: 'none' });
  }, [setLeaseLifecycle]);

  const selectedUnitIds = useMemo(() => {
    const tempIds: string[] = [];

    Object.keys(selectedUnitIdsMap).forEach((key) => {
      if (selectedUnitIdsMap[key]) {
        tempIds.push(key);
      }
    });

    return tempIds;
  }, [selectedUnitIdsMap]);

  const handleChangeUnit = useCallback(() => {
    if (!projectId || !buildingId || !anchor) {
      return;
    }

    handleChangeUnitStatus(
      anchor.unit.id,
      anchor.currentState,
      anchor.currentSubState
    );

    handleClosePopover();
  }, [anchor, buildingId, handleChangeUnitStatus, projectId]);

  const handleChangeCurrentState = (state: LeaseLifecycle) => {
    setAnchor((prev) => {
      if (prev) {
        return {
          ...prev,
          currentState: state,
          currentSubState: Object.values(subStateMap[state])[0] as SubStateType,
        };
      }

      return null;
    });
  };

  const handleChangeCurrentSubState = (subState: SubStateType) => {
    setAnchor((prev) => {
      if (prev) {
        return {
          ...prev,
          currentSubState: subState,
        };
      }

      return null;
    });
  };

  if (!project) {
    return null;
  }

  const currentState = anchor ? anchor.currentState : LeaseLifecycle.NOTICE;
  const subStateList = Object.values(subStateMap[currentState]);

  return (
    <Stack gap="16px" className="w-full min-w-[470px]">
      <Stack gap="16px" className="sticky top-0 z-20 bg-gray-950 p-24">
        <Breadcrumbs
          aria-label="breadcrumb"
          className="flex items-center text-stone-200 text-opacity-50"
        >
          <MLink
            underline="hover"
            fontSize={20}
            color="#E6E3E380"
            href="/portfolio"
          >
            Portfolio
          </MLink>
          <MLink underline="hover" fontSize={20} color="#E6E3E3">
            {project?.name || ''}
          </MLink>
        </Breadcrumbs>

        <Typography variant="caption" className="text-stone-200">
          {units.length} units
        </Typography>

        <PortfolioFilterBar filterItems={filterItems} />

        <Accordion
          className="!mt-0 !bg-transparent !pb-0"
          sx={{
            '& .MuiButtonBase-root': {
              paddingBottom: '0 !important',
              minHeight: '30px',
              borderBottom: '2px solid #e6e3e31f',
            },
            '& .Mui-expanded': {
              minHeight: '30px',
            },
          }}
          expanded={isExpanded}
          onChange={(_e, expanded) => setIsExpanded(!!expanded)}
        >
          <AccordionSummary
            expandIcon={<ExpandMoreIcon />}
            aria-controls="panel1-content"
            id="panel1-header"
            className="!mb-0 justify-start gap-8 !border-b-2 !border-b-stone-200/10 !p-0 !pb-15"
            sx={{
              '& .MuiAccordionSummary-content': {
                flexGrow: 0,
                paddingTop: '14px',
                paddingBottom: '12px',
                margin: '0 !important',
              },
              '& .MuiSvgIcon-root': {
                color: 'white',
              },
            }}
          >
            <Typography variant="body1" className="text-white">
              Highlights
            </Typography>
          </AccordionSummary>
          <AccordionDetails className="overflow-hidden !p-0">
            <PortfolioHighlight type="accordion" />
          </AccordionDetails>
        </Accordion>
      </Stack>

      <Stack direction="row" gap="24px" className="w-full px-24 pb-24">
        <UnitsTable units={units} />

        <div
          className={twMerge(
            'flex h-[calc(100vh-220px)] items-center justify-start'
          )}
          style={{
            width: `calc(100% - 714px)`,
            top: isExpanded ? '480px' : '250px',
          }}
        >
          {project.buildings.length > 0 ? (
            <BuildingModel
              building={project.buildings[0]}
              units={units}
              expandedStatus={[]}
              subStatus={null}
              selectedUnitIds={selectedUnitIds}
              onSelectUnit={handleClickUnit}
              onChangeUnitStatus={handleChangeUnitStatus}
            />
          ) : null}
          {userData?.isDev && (
            <Link to={`/projects/${projectId}/${buildingId}/model`}>
              <Button variant="outlined" className="absolute right-4 top-0">
                Edit Project
              </Button>
            </Link>
          )}
        </div>
      </Stack>

      <Popover
        open={Boolean(anchor)}
        anchorEl={anchor?.element}
        onClose={handleClosePopover}
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
        slotProps={{
          paper: {
            className: 'bg-black',
          },
        }}
      >
        {anchor !== null ? (
          <UnitStateForm
            unitId={anchor.unit.id}
            currentState={anchor.currentState}
            currentSubState={anchor.currentSubState}
            subStateList={subStateList}
            onChangeCurrentState={handleChangeCurrentState}
            onChangeCurrentSubState={handleChangeCurrentSubState}
          >
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              gap="24px"
            >
              <Button
                variant="contained"
                endIcon={<ArrowRightAltIcon className="text-white" />}
                fullWidth
              >
                <Link
                  to={`/projects/${projectId}/${buildingId}/units/${anchor.unit.id}`}
                >
                  Details
                </Link>
              </Button>
              <Button
                variant="contained"
                endIcon={<SaveAsOutlinedIcon className="text-white" />}
                onClick={handleChangeUnit}
                fullWidth
              >
                Save
              </Button>
            </Stack>
          </UnitStateForm>
        ) : null}
      </Popover>
    </Stack>
  );
}
