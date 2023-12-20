import { FC, SVGProps } from 'react';
import IconLoop from '@/assets/images/icons/icon-loop.svg?react';
import IconChecklist from '@/assets/images/icons/icon-checklist.svg?react';
import IconProject from '@/assets/images/icons/icon-project.svg?react';
import IconTeam from '@/assets/images/icons/icon-team.svg?react';
import IconCalendar from '@/assets/images/icons/icon-calendar.svg?react';
import IconActivity from '@/assets/images/icons/icon-activity.svg?react';
import IconDocument from '@/assets/images/icons/icon-document.svg?react';
import IconFolder from '@/assets/images/icons/icon-folder.svg?react';
import IconMapPin from '@/assets/images/icons/icon-map-pin.svg?react';
import IconNavArrowLeft from '@/assets/images/icons/icon-nav-arrow-left.svg?react';
import IconNavArrowRight from '@/assets/images/icons/icon-nav-arrow-right.svg?react';
import IconVacancy from '@/assets/images/icons/icon-vacancy.svg?react';
import IconNet from '@/assets/images/icons/icon-net.svg?react';

export const iconTypes = {
  loop: IconLoop,
  checklist: IconChecklist,
  project: IconProject,
  team: IconTeam,
  calendar: IconCalendar,
  activity: IconActivity,
  document: IconDocument,
  folder: IconFolder,
  mapPin: IconMapPin,
  navArrowLeft: IconNavArrowLeft,
  navArrowRight: IconNavArrowRight,
  vacancy: IconVacancy,
  net: IconNet,
};

type Props = {
  name: keyof typeof iconTypes;
} & SVGProps<SVGSVGElement>;

const AppIcon: FC<Props> = ({ name, ...props }) => {
  const Icon = iconTypes[name];

  return <Icon {...props} />;
};

export default AppIcon;
