import { Card, CardContent, CardProps } from '@mui/material';
import { twMerge } from 'tailwind-merge';

export type BaseCardProps = CardProps;

export const BaseCard = ({ className, ...rest }: CardProps) => {
  return (
    <Card
      variant="outlined"
      className={twMerge('rounded-[10px] !bg-white/5', className)}
    >
      <CardContent className="w-full !p-0">{rest.children}</CardContent>
    </Card>
  );
};
