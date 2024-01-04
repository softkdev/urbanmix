import { useCallback } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';

import { StepFormWrapper } from './StepFormWrapper';

import { OutlinedInput, FileUploadInput } from '@/common/inputs';

const validationSchema = Yup.object().shape({
  units: Yup.number()
    .min(0, 'Units is required to greater than zero')
    .required('Units is required'),
  floors: Yup.number()
    .min(0, 'Floors is required to greater than zero')
    .required('Floors is required'),
  csv: Yup.mixed().required('Csv file is required'),
});

export type UnitMixFormData = {
  units: number;
  floors: number;
  csv: File;
};

export type UnitMixFormProps = {
  formData: UnitMixFormData | null;
  onPrev(): void;
  onNext(data: UnitMixFormData): void;
};

export function UnitMixForm({ formData, onNext, onPrev }: UnitMixFormProps) {
  const formik = useFormik<{
    units?: number;
    floors?: number;
    csv?: File;
  }>({
    initialValues: formData ? { ...formData } : {},
    validationSchema,
    onSubmit(values) {
      onNext({
        units: values.units!,
        floors: values.floors!,
        csv: values.csv!,
      });
    },
  });

  const handleClickNext = useCallback(() => {
    if (!formik.isValid) {
      return;
    }
    formik.submitForm().catch((err) => console.log(err));
  }, [formik]);

  return (
    <StepFormWrapper
      step={1}
      totalStep={3}
      title="Upload Your Unit Mix"
      onPrev={onPrev}
      onNext={handleClickNext}
    >
      <OutlinedInput
        label="Number of Units"
        placeholder="200"
        value={formik.values.units}
        onChange={(value) => {
          formik
            .setValues({
              ...formik.values,
              units: Number.isNaN(+value) ? 0 : +value,
            })
            .catch((err) => console.log(err));
        }}
        error={formik.values.units ? !formik.errors.units : undefined}
        helperText={formik.errors.units}
        inputProps={{
          type: 'text',
        }}
      />
      <OutlinedInput
        label="Number of Floors"
        placeholder="15"
        value={formik.values.floors}
        onChange={(value) => {
          formik
            .setValues({
              ...formik.values,
              floors: Number.isNaN(+value) ? 0 : +value,
            })
            .catch((err) => console.log(err));
        }}
        error={formik.values.floors ? !formik.errors.floors : undefined}
        helperText={formik.errors.floors}
        inputProps={{
          type: 'text',
        }}
      />
      <br />
      <FileUploadInput
        accept=".csv"
        label="Upload Unit Mix File"
        filename={formik.values.csv?.name || ''}
        onSelect={(file) => {
          formik
            .setValues({
              ...formik.values,
              csv: file,
            })
            .catch((err) => console.log(err));
        }}
        error={formik.values.csv ? !formik.errors.csv : undefined}
        helperText={formik.errors.csv}
      />
    </StepFormWrapper>
  );
}
