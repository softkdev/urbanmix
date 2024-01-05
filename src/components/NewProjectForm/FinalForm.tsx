import { Typography } from '@mui/material';
import done from '@/assets/images/done.jpg';

import { StepFormWrapper } from './StepFormWrapper';

export type FinalFormProps = {
  onClickProject(): void;
  onClickPortfolio(): void;
};

export function FinalForm({
  onClickProject,
  onClickPortfolio,
}: FinalFormProps) {
  return (
    <StepFormWrapper
      step={3}
      totalStep={3}
      title="You're all Done!"
      onClickToPortfolio={onClickPortfolio}
      onClickToProject={onClickProject}
    >
      <div className="flex w-full flex-col items-center gap-5">
        <img src={done} alt="alt" className="h-[342px] w-[219px]" />
        <Typography
          variant="h3"
          component="h3"
          className="leading-10 text-[#F528AB]"
        >
          Now Let Us Do Our Magic...
        </Typography>
        <Typography
          variant="h3"
          component="h3"
          className="leading-10 text-[#F528AB]"
        >
          We will notify you by email
        </Typography>
      </div>
    </StepFormWrapper>
  );
}
