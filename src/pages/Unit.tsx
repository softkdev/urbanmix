import { useEffect, useState, useContext } from 'react';
import { useParams } from 'react-router-dom';
import { Stack, Typography } from '@mui/material';

import { AppContextProvider } from '@/shared/context/AppContextProvider';
import { useUIContext, useLoading } from '@/shared/context/UIContextProvider';
import { useAlert } from '@/contexts/Alert/AlertContext';

import { Project, Unit } from '@/shared/interfaces/Project';
import { getProjectById, getUnitById } from '@/shared/data/data_connector';

import { UnitD3Model } from '@/components/UnitD3Model/UnitD3Model';
import { UnitOverview } from '@/components/UnitOverview/UnitOverview';
import { UnitTabs, tabList } from '@/components/UnitTabs/UnitTabs';
import { ActionsTabContent } from '@/components/UnitTabs/ActionsTabContent';
import { Breadcrumbs } from '@/components/shared/Breadcrumbs/Breadcrumbs';

const UnitPage = () => {
  const { projectId, buildingId, unitId } = useParams<{
    projectId: string;
    buildingId: string;
    unitId: string;
  }>();

  const { setLastSelectedUnitPage } = useContext(AppContextProvider);
  const { setLeaseLifecycle } = useUIContext();
  const { showAlert } = useAlert();
  const { createLoading } = useLoading();

  const [project, setProject] = useState<Project | null>(null);
  const [unit, setUnit] = useState<Unit | null>(null);

  const [tabKey, setTabKey] = useState<string>(tabList[0].tabId);

  useEffect(() => {
    if (projectId && buildingId && unitId) {
      setLastSelectedUnitPage({
        projectId,
        unitId,
      });

      const loader = createLoading();

      loader.startLoading({ title: 'Loading Unit...' });

      getUnitById(projectId, unitId).then((value) => {
        if (value) {
          setUnit(value);
        } else {
          showAlert('Unit not exists!', 'error');
        }

        getProjectById(projectId).then((_project) => {
          loader.stopLoading();
          setProject(_project);
        });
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
    unitId,
    createLoading,
    setLastSelectedUnitPage,
  ]);

  useEffect(() => {
    setLeaseLifecycle({ mode: 'none' });
  }, [setLeaseLifecycle]);

  const paths = [
    {
      label: 'ACME Portfolio',
      href: '/portfolio',
    },
    {
      label: project?.name || 'Building',
      href: `/projects/${project?.id}/${project?.buildings[0].id}`,
    },
    {
      label: unit?.name || unitId || 'Unit',
      href: window.location.href,
    },
  ];

  return (
    <Stack gap="24px" className="h-full w-full min-w-[470px]">
      <Stack gap="24px" className="p-24 pb-0">
        <Breadcrumbs paths={paths} />

        {unit && <UnitOverview unit={unit} />}
      </Stack>

      <UnitTabs tabKey={tabKey} setTabKey={setTabKey} />

      <Stack direction="row" className="flex-1 p-24 pt-0" gap="96px">
        <Stack className="w-[430px]">
          {tabKey === 'actions' ? (
            <ActionsTabContent />
          ) : (
            <Typography variant="body1" className="text-gray-400">
              Coming soon...
            </Typography>
          )}
        </Stack>

        <Stack
          direction="row"
          gap="24px"
          className="relative flex-1 overflow-hidden rounded-xl"
        >
          {unit && project?.buildings[0].modelPath ? (
            <UnitD3Model
              buildingModelPath={project?.buildings[0].modelPath}
              unit={unit}
            />
          ) : null}
        </Stack>
      </Stack>
    </Stack>
  );
};

export default UnitPage;
