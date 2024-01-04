import { ReactNode } from 'react';
import { Typography, Button } from '@mui/material';

import { ArrowLeft, ArrowRight } from '@/common/icons';

export type StepFormWrapperProps = {
  step: number;
  totalStep: number;
  title: string;
  onPrev?(): void;
  onNext?(): void;
  onFinish?(): void;
  onClickToProject?(): void;
  onClickToPortflio?(): void;
  children?: ReactNode;
};

export function StepFormWrapper({
  step,
  totalStep,
  title,
  children,
  onPrev,
  onNext,
  onFinish,
  onClickToProject,
  onClickToPortflio,
}: StepFormWrapperProps) {
  const prevControlButton =
    step !== 0 && step !== totalStep ? (
      <Button
        variant="contained"
        onClick={onPrev}
        color="secondary"
        className="rounded bg-[rgba(245,40,169,0.60)] px-24 py-8 text-base  font-semibold leading-5 tracking-[.4px]"
        startIcon={<ArrowLeft />}
      >
        Previous Step
      </Button>
    ) : null;

  const nextControlButton =
    step !== 2 && step !== totalStep ? (
      <Button
        variant="contained"
        onClick={onNext}
        color="secondary"
        className="flex items-center rounded bg-[#F528A9] px-24 py-8 text-base  font-semibold leading-5 tracking-[.4px]"
        endIcon={<ArrowRight />}
      >
        Next Step
      </Button>
    ) : null;

  const finishControlButton =
    step === totalStep - 1 && step !== totalStep ? (
      <Button
        variant="contained"
        onClick={onFinish}
        color="secondary"
        className="rounded bg-[#F528A9] px-24 py-8 text-base  font-semibold leading-5 tracking-[.4px]"
        startIcon={<ArrowRight />}
      >
        Finish
      </Button>
    ) : null;

  const toProjectButton =
    step === totalStep ? (
      <Button
        variant="contained"
        onClick={onClickToProject}
        color="secondary"
        className="rounded bg-[#F528A9] px-24 py-8 text-base  font-semibold leading-5 tracking-[.4px]"
        startIcon={<ArrowRight />}
      >
        Go to Project
      </Button>
    ) : null;

  const toPortfolioButton =
    step === totalStep ? (
      <Button
        variant="contained"
        onClick={onClickToPortflio}
        color="secondary"
        className="rounded bg-[#F528A9] px-24 py-8 text-base  font-semibold leading-5 tracking-[.4px]"
        startIcon={<ArrowRight />}
      >
        Go to Portflio
      </Button>
    ) : null;

  return (
    <div className="flex min-w-[480px] flex-col items-center gap-8 p-8">
      {step !== totalStep ? (
        <Typography
          variant="body1"
          component="p"
          className="font-bold leading-6 text-[#54EAFF]"
        >
          Step {step + 1}
        </Typography>
      ) : null}

      <Typography
        variant="h3"
        component="h3"
        className="font-bold leading-6 text-white"
      >
        {title}
      </Typography>

      <div className="flex w-full flex-col items-start justify-start gap-2.5 bg-[#000000DE] shadow-[0px_10px_17px_0px_rgba(38,_51,_77,_0.12)]">
        {children}
      </div>

      <div className="mt-40 flex flex-row items-center justify-center gap-32">
        {prevControlButton}
        {nextControlButton}
        {finishControlButton}
        {toProjectButton}
        {toPortfolioButton}
      </div>
    </div>
  );
}
