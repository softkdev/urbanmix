import { useCallback } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';

import { FileUploadInput, OutlinedInput, Select } from '@/common/inputs';

import { StepFormWrapper } from './StepFormWrapper';

export enum BuildingType {
  'Residential' = 'Residential',
  'Commercial' = 'Commercial',
  'Industrial' = 'Industrial',
}

export const buildingTypeOptions = [
  { label: 'Residential', value: BuildingType.Residential },
  { label: 'Commercial', value: BuildingType.Commercial },
  { label: 'Industrial', value: BuildingType.Industrial },
];

const validationSchema = Yup.object().shape({
  name: Yup.string().required('Name is required'),
  address: Yup.string().required('Address is required'),
  type: Yup.mixed<BuildingType>()
    .oneOf(Object.values(BuildingType))
    .required('Address is required'),
  yearBuilt: Yup.number()
    .min(1800, 'Year Built is required to greater than 1800 years')
    .max(2029, 'Year Built is required to lesser than 2029')
    .required('Year Built is required'),
  cover: Yup.mixed().required('Cover Image is required'),
  csv: Yup.mixed().required('Csv file is required'),
});

export type BuildingIDFormData = {
  name: string;
  address: string;
  type: BuildingType;
  yearBuilt: number;
  cover: File | null;
  csv: File | null;
};

export type BuildingIDStepFormProps = {
  formData: BuildingIDFormData | null;
  onNext(data: BuildingIDFormData): void;
};

export function BuildingIDStepForm({
  formData,
  onNext,
}: BuildingIDStepFormProps) {
  const formik = useFormik<BuildingIDFormData>({
    initialValues: formData
      ? {
          ...formData,
        }
      : {
          address: '',
          yearBuilt: 1800,
          cover: null,
          csv: null,
          name: '',
          type: BuildingType.Residential,
        },
    validationSchema,
    onSubmit(values) {
      onNext(values);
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
      step={0}
      totalStep={3}
      title="Enter Your Project Details"
      onNext={handleClickNext}
    >
      <OutlinedInput
        label="Name"
        placeholder="The Carlyle"
        value={formik.values.name}
        onChange={(value) => {
          formik
            .setValues({
              ...formik.values,
              name: value,
            })
            .catch((err) => console.log(err));
        }}
        error={
          formik.values.name && formik.values.name.trim() !== ''
            ? !formik.errors.name
            : undefined
        }
        helperText={formik.errors.name}
        inputProps={{
          type: 'text',
        }}
      />
      <OutlinedInput
        label="Address"
        placeholder="35 East 76th Street, #3006"
        value={formik.values.address}
        onChange={(value) => {
          formik
            .setValues({
              ...formik.values,
              address: value,
            })
            .catch((err) => console.log(err));
        }}
        error={
          formik.values.address && formik.values.address.trim() !== ''
            ? !formik.errors.address
            : undefined
        }
        helperText={formik.errors.address}
        inputProps={{
          type: 'text',
        }}
      />
      <Select
        label="Type"
        placeholder="Residential"
        value={formik.values.type}
        onChange={(value) => {
          formik
            .setValues({
              ...formik.values,
              type: value as BuildingType,
            })
            .catch((err) => console.log(err));
        }}
        error={formik.values.type ? !formik.errors.type : undefined}
        helperText={formik.errors.type}
        inputProps={{
          type: 'text',
        }}
        options={buildingTypeOptions}
      />

      <OutlinedInput
        label="Year Built"
        placeholder="1929"
        value={formik.values.yearBuilt}
        onChange={(value) => {
          formik
            .setValues({
              ...formik.values,
              yearBuilt: Number.isNaN(+value) ? 0 : +value,
            })
            .catch((err) => console.log(err));
        }}
        error={formik.values.yearBuilt ? !formik.errors.yearBuilt : undefined}
        helperText={formik.errors.yearBuilt}
        inputProps={{
          type: 'number',
          min: 1800,
          max: 2029,
        }}
      />
      <FileUploadInput
        accept="image/*"
        label="Upload Cover Image"
        filename={formik.values.cover?.name || ''}
        onSelect={(file) => {
          formik
            .setValues({
              ...formik.values,
              cover: file,
            })
            .catch((err) => console.log(err));
        }}
        error={formik.values.cover ? !formik.errors.cover : undefined}
        helperText={formik.errors.cover}
      />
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
