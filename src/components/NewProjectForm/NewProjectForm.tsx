import { useState, useMemo, useCallback } from 'react';
import { Typography } from '@mui/material';

import { ProjectStepper } from '@/components/ProjectStepper';
import { BuildingIDStepForm, BuildingIDFormData } from './BuildingIDStepForm';
// import { UnitMixFormData } from './UnitMixForm';
import { FloorPlansForm, VerifyUnitMixTypeItem } from './FloorPlansForm';
import { FinalForm } from './FinalForm';

const steps = ['Building ID', 'Unit Mix', 'Floor Plans'];

export type NewProjectFormProps = {
  onClose(): void;
};

export function NewProjectForm({ onClose }: NewProjectFormProps) {
  const [step, setStep] = useState(0);
  const [buildingData, setBuildingData] = useState<BuildingIDFormData | null>(
    null
  );
  // const [unitMixFormData, setUnitMixData] = useState<UnitMixFormData | null>(
  //   null
  // );

  // const [floorPlansData, setFloorPlansData] = useState<VerifyUnitMixTypeItem[]>(
  //   []
  // );
  const [, setFloorPlansData] = useState<VerifyUnitMixTypeItem[]>([]);

  // eslint-disable-next-line @typescript-eslint/unbound-method
  // const { addNewProject } = useContext(ProjectContext);

  // useEffect(() => {
  //   console.log('rendered');
  //   if (buildingData && unitMixFormData && floorPlansData) {
  //     // addNewProject(buildingData, unitMixFormData, floorPlansData);
  //   }
  // }, [addNewProject, buildingData, floorPlansData, unitMixFormData]);

  const handleStep = () => {
    setStep((old) => old + 1);
  };
  const handleBackStep = () => {
    setStep((old) => old - 1);
  };

  const handleNextForBuildingIDStep = useCallback(
    (data: BuildingIDFormData) => {
      setBuildingData(data);
      // setUnitMixData({file: data.csv});
      handleStep();
    },
    []
  );

  // const handleNextForUnitMixStep = useCallback((data: UnitMixFormData) => {
  //   setUnitMixData(data);
  //   handleStep()
  // }, []);

  const handleFinishForFloorPlans = useCallback(
    (data: VerifyUnitMixTypeItem[]) => {
      setFloorPlansData(data);
      handleStep();
    },
    []
  );

  const formCom = useMemo(() => {
    const tempForms = [
      <BuildingIDStepForm
        formData={buildingData}
        onNext={handleNextForBuildingIDStep}
      />,
      // <UnitMixForm
      //   formData={unitMixFormData}
      //   onPrev={() => setStep(0)}
      //   onNext={handleNextForUnitMixStep}
      // />,
      <FloorPlansForm
        // floors={unitMixFormData?.floors || 0}
        floors={3}
        onPrev={handleBackStep}
        onFinish={handleFinishForFloorPlans}
      />,
      <FinalForm onClickProject={onClose} onClickPortfolio={onClose} />,
    ];

    return tempForms[step];
  }, [
    buildingData,
    handleNextForBuildingIDStep,
    handleFinishForFloorPlans,
    onClose,
    step,
  ]);

  return (
    <div className="absolute left-1/2 top-1/2 z-10 w-full max-w-[780px] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-[#54EAFF] bg-[#38384A] px-12 py-2.5">
      <div className="border-r-16 flex  flex-row justify-between gap-4 overflow-auto rounded-2xl bg-black px-30 py-40">
        <div className="flex flex-col items-start justify-start gap-40">
          <Typography
            variant="h3"
            component="h3"
            className="text-25px text-white"
          >
            Add New Project
          </Typography>
          <div className="flex flex-row items-center justify-between gap-4">
            <ProjectStepper activeStep={step} steps={steps} />
          </div>
        </div>
        <div className="mt-35 flex flex-col items-center gap-2">{formCom}</div>
      </div>
    </div>
  );
}
