import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Stack } from '@mui/material';
import { Breadcrumbs } from '@/components/shared/Breadcrumbs/Breadcrumbs';
import { ActionItem, Project, Unit } from '@/shared/interfaces/Project';
import { useLoading } from '@/shared/context/UIContextProvider';
import { useAlert } from '@/contexts/Alert/AlertContext';
import {
  getActionItemsByBuildingId,
  getProjectById,
  getUnitsByProjectId,
} from '@/shared/data/data_connector';
import BuildingModel from '@/components/BuildingModel/BuildingModel';
import { AnalyzingFilter } from '@/shared/enums';
import TodoTabs, { tabList } from '@/components/TodoTabs/TodoTabs';
import { TodoTable } from '@/components/TodoTabs/TodoTable';
import NavigateSelect from '@/components/shared/Selects/NavigateSelect';

export default function TodoBuildingPage() {
  const { projectId, buildingId } = useParams<{
    projectId: string;
    buildingId: string;
  }>();
  const [project, setProject] = useState<Project | null>(null);
  const [units, setUnits] = useState<Unit[]>([]);
  const [selectedUnitIdsMap, setSelectedUnitIdsMap] = useState<
    Record<string, boolean>
  >({});
  const [actionItems, setActionItems] = useState<ActionItem[]>([]);
  const [tabKey, setTabKey] = useState<string>(tabList[0].tabId);
  const [todoItems, setTodoItems] = useState<Record<string, ActionItem[]>>({});

  const { showAlert } = useAlert();
  const { createLoading } = useLoading();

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
  }, [projectId, buildingId, showAlert, createLoading]);

  useEffect(() => {
    if (projectId && buildingId) {
      const unitLoader = createLoading();

      unitLoader.startLoading({ title: 'Loading Units from db...' });

      getUnitsByProjectId(projectId).then((_units) => {
        setUnits(_units);
        unitLoader.stopLoading();
      });

      const actionItemsLoader = createLoading();

      actionItemsLoader.startLoading({ title: 'Loading Todo...' });

      getActionItemsByBuildingId(projectId, +buildingId).then((value) => {
        setActionItems(value);
        actionItemsLoader.stopLoading();
      });
    } else {
      showAlert(
        'There is something wrong, please check your connectivity!',
        'error'
      );
    }
  }, [projectId, buildingId, showAlert, createLoading]);

  useEffect(() => {
    const filteredItems = actionItems.reduce<Record<string, ActionItem[]>>(
      (acc, item) => {
        const tabId = item.category;
        acc[tabId] = [...(acc[tabId] ?? []), item];
        return acc;
      },
      {}
    );
    filteredItems[tabList[0].tabId] = actionItems;
    setTodoItems(filteredItems);
  }, [actionItems]);

  const handleHoverUnit = useCallback((unitId: string | null) => {
    const h = unitId;
    // console.log('handleHoverUnit', unitId);
  }, []);

  const handleSelectUnit = useCallback((unitId: string) => {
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

  const selectedUnitIds = useMemo(() => {
    const tempIds: string[] = [];

    Object.keys(selectedUnitIdsMap).forEach((key) => {
      if (selectedUnitIdsMap[key]) {
        tempIds.push(key);
      }
    });

    return tempIds;
  }, [selectedUnitIdsMap]);

  const unitsDropDown: Record<string, string> = useMemo(() => {
    const routeingMap: Record<string, string> = {};
    units.forEach((unit) => {
      routeingMap[`${projectId}/${buildingId}/units/${unit.id}`] = unit.id;
    });
    return routeingMap;
  }, [projectId, buildingId, units]);

  if (!project) {
    return null;
  }

  const breadcrumbsPath = [
    {
      label: 'Actions Breakdown',
      href: '/todo',
    },
    {
      label: 'ACME Portfolio',
      href: '/todo',
    },
    {
      label: project?.name || 'Building',
      href: `/todo/${project?.id}/${project?.buildings[0].id}`,
    },
  ];

  return (
    <Stack gap="16px" className="h-full w-full min-w-[470px] p-24">
      <Stack gap="24px" direction="row" className="p-24 pb-0">
        <Breadcrumbs paths={breadcrumbsPath} />
        <NavigateSelect
          pathRoot="todo"
          items={unitsDropDown}
          placeHolder="Select Unit"
        />
      </Stack>

      <TodoTabs setTabKey={setTabKey} tabKey={tabKey} />
      <Stack gap="24px" direction="row" className="flex-1">
        <TodoTable
          actions={todoItems[tabKey] ?? []}
          onSelectUnit={handleSelectUnit}
        />
        <Stack
          direction="row"
          alignItems="center"
          style={{
            width: `calc(100% - 714px)`,
          }}
        >
          {project.buildings.length > 0 ? (
            <BuildingModel
              building={project.buildings[0]}
              units={units}
              expandedStatus={[]}
              subStatus={null}
              analyzingFilter={AnalyzingFilter.None}
              selectedUnitIds={selectedUnitIds}
              onSelectUnit={handleSelectUnit}
              onHoverUnit={handleHoverUnit}
            />
          ) : null}
        </Stack>
      </Stack>
    </Stack>
  );
}
