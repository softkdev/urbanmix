import { useMemo } from 'react';
import { Breadcrumbs } from '@/components/shared/Breadcrumbs/Breadcrumbs';
import { Stack } from '@mui/material';
import NavigateSelect from '@/components/shared/Selects/NavigateSelect';
import { useProjects } from '@/shared/hooks/useProjects';

export default function TodoPortfolio() {
  const projects = useProjects();

  const breadcrumbsPath = [
    {
      label: 'Actions Breakdown',
      href: '#',
    },
    {
      label: 'ACME Portfolio',
      href: '/todo',
    },
  ];

  const buildings: Record<string, string> = useMemo(() => {
    const buildingMap: Record<string, string> = {};
    projects.forEach((project) => {
      buildingMap[`${project.id}/${project.buildings[0].id}`] = project.name;
    });
    return buildingMap;
  }, [projects]);

  return (
    <Stack gap="24px" className="w-full min-w-[470px]">
      <Stack gap="24px" direction="row" className="p-24 pb-0">
        <Breadcrumbs paths={breadcrumbsPath} />
        <NavigateSelect
          pathRoot="todo"
          items={buildings}
          placeHolder="Select Building"
        />
      </Stack>
    </Stack>
  );
}
