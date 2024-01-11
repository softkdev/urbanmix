import { Step, StepIcon, StepLabel, Stepper } from '@mui/material';

export type ProjectStepperProps = {
  activeStep: number;
  steps: string[];
};

export function ProjectStepper({ activeStep, steps }: ProjectStepperProps) {
  const notCompletedIconClass =
    'text-5 flex h-[55px] w-[55px] items-center justify-center  rounded-full border-4 border-[#54EAFF] font-bold leading-6 text-[#54EAFF] border-solid';
  const completedIconClass =
    'text-5 flex h-[55px] w-[55px] items-center justify-center  rounded-full bg-[#54EAFF] font-bold leading-6 text-[rgba(0,0,0,0.87)]';
  const notCompletedLabelClass =
    '!text-[#7C818F] text-center !text-[18px] !font-normal !leading-6';
  const completedLabelClass =
    '!text-[#54EAFF] text-center !text-[18px] !font-normal !leading-6';

  return (
    <Stepper
      activeStep={activeStep}
      orientation="vertical"
      connector={
        <div className="m-[-4px] h-[100px] border-l-2 border-l-[#54EAFF]" />
      }
      className="h-full translate-x-1/2"
    >
      {steps.map((step, index) => (
        <Step key={step}>
          <StepLabel
            className="flex translate-x-[-50%] flex-col items-center justify-center"
            icon={
              <StepIcon
                icon={
                  <div
                    className={
                      activeStep >= index
                        ? completedIconClass
                        : notCompletedIconClass
                    }
                  >
                    {index + 1}
                  </div>
                }
                className="p-0"
              />
            }
            componentsProps={{
              label: {
                className:
                  activeStep >= index
                    ? completedLabelClass
                    : notCompletedLabelClass,
              },
            }}
          >
            {step}
          </StepLabel>
        </Step>
      ))}
    </Stepper>
  );
}
