import { Tooltip } from '@mui/material';

import { InfoCircle } from '@/components/shared/Icons/InfoCircle';
import { CheckCircle } from '@/components/shared/Icons/CheckCircle';
import { Circle } from '@/components/shared/Icons/Circle';

const icons = {
  bad: {
    icon: (
      <InfoCircle
        className="text-[20px] text-primary-300"
        viewBox="0 0 20px 20px"
      />
    ),
    label: 'bad',
    tooltip: 'Element needs to be fixed or replaced',
  },
  good: {
    label: 'good',
    icon: (
      <CheckCircle
        viewBox="0 0 20px 20px"
        className="text-[20px] text-[#66CCBE]"
      />
    ),
    tooltip: 'Element is in good state',
  },
  noCondition: {
    label: 'noCondition',
    icon: (
      <Circle viewBox="0 0 20px 20px" className="text-[20px] text-[#D1B775]" />
    ),
    tooltip: 'Element is in good state',
  },
};

export type ConditionIconProps = {
  variant: 'bad' | 'good' | 'noCondition';
};

export function ConditionIcon({ variant }: ConditionIconProps) {
  return (
    <Tooltip
      title={icons[variant].tooltip}
      placement="top"
      className="z-[2000]"
    >
      <span className="flex items-center">{icons[variant].icon}</span>
    </Tooltip>
  );
}
