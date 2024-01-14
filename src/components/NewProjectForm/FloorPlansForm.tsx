import { useState } from 'react';
import { Button } from '@mui/material';

import { StepFormWrapper } from './StepFormWrapper';
// import { OutlinedInput } from '@/common/inputs';
// import { FileUploadButton } from '@/common/buttons';

export enum BuildingType {
  'Residential' = 'Residential',
  'Educational' = 'Educational',
  'Institutional' = 'Institutional',
  'Assembly' = 'Assembly',
  'Business' = 'Business',
}

export interface VerifyUnitMixTypeItem {
  id: string;
  br: number;
  baths: number;
  sqft: number;
  stage: string;
  floor: number;
}

function generateData(floors: number): VerifyUnitMixTypeItem[] {
  const data: VerifyUnitMixTypeItem[] = [];

  for (let i = 0; i < floors; i += 1) {
    data.push({
      id: `${i + 1}`,
      baths: 2,
      br: 3,
      floor: floors,
      stage: 'NOTICE',
      sqft: 976,
    });
  }

  return data;
}

export type FloorPlansFormData = {
  type: string;
  units: number;
  plan: File;
}[];

export type FloorPlansFormProps = {
  floors: number;
  onPrev(): void;
  onFinish(data: VerifyUnitMixTypeItem[]): void;
};

// Unit ID: string (user defined not automatic, don't allow duplicates) - required
// BR: int (bedrooms)
// Baths: int (bathrooms)
// Sqft: number
// Stage: string
// Floor: int - required

export function FloorPlansForm({
  floors,
  onFinish,
  onPrev,
}: FloorPlansFormProps) {
  const [data, setData] = useState<VerifyUnitMixTypeItem[]>(
    generateData(floors)
  );

  // const [isCheckValidation, setIsCheckValidation] = useState(false);
  const [, setIsCheckValidation] = useState(false);

  const handleAddUnit = () => {
    setData([
      ...data,
      { ...data[0], id: `${Number(data[data.length - 1].id) + 1}` },
    ]);
  };

  const handleClickFinish = () => {
    setIsCheckValidation(true);
    onFinish(data);

    // let invalid = false;

    // data.forEach((item) => {
    //   if (!item.type || item.type.trim() === '') {
    //     invalid = true;
    //   }
    //   if (!item.units || item.units <= 0) {
    //     invalid = true;
    //   }
    //   if (!item.plan) {
    //     invalid = true;
    //   }
    // });

    // if (invalid) {
    //   console.log(invalid);
    //   return;
    // }
  };

  // const handleChange = (item: {
  //   id: string;
  //   type?: string;
  //   units?: number;
  //   plan?: File;
  // }) => {
  //   setData((prev) => {
  //     return [
  //       ...prev.map((item1) => {
  //         if (item1.id === item.id) {
  //           return item;
  //         }

  //         return item1;
  //       }),
  //     ];
  //   });
  // };

  const dataHeader = [
    'Unit ID',
    'BR',
    'Baths',
    'SqFt',
    // 'Lease End',
    // 'Rent',
    'Stage',
    'Floor',
  ];

  return (
    <StepFormWrapper
      step={1}
      totalStep={3}
      title="Verify Uploaded Unit Mix"
      onPrev={onPrev}
      onNext={handleClickFinish}
    >
      <div className="flex min-w-[570px] flex-col gap-5 ">
        <div className="flex justify-between rounded-[100px] bg-[linear-gradient(270deg,_rgba(255,_255,_255,_0.64)_17.63%,_rgba(255,_255,_255,_0.22)_76.7%)] pl-17 pr-43 text-sm">
          {dataHeader.map((item, key) => (
            <>
              {key > 0 && <span className="my-3 w-1 bg-[#6F79A6]" />}
              {/* eslint-disable-next-line react/no-array-index-key */}
              <div className="flex-1 text-center" key={key}>
                {item}
              </div>
            </>
          ))}
        </div>
        <div className="flex max-h-[400px] flex-col gap-5 overflow-auto">
          {data?.map((item, key) => (
            <div
              // eslint-disable-next-line react/no-array-index-key
              key={key}
              className="flex justify-between rounded-[100px] bg-[#4A4E6B] pl-17 pr-43 text-sm"
            >
              {Object.keys(item).map((keyItem, index) => (
                <>
                  {index > 0 && <span className="my-3 w-1 bg-[#6F79A6]" />}
                  {/* eslint-disable-next-line react/no-array-index-key */}
                  <div key={keyItem + index} className="flex-1 text-center">
                    {item[keyItem as keyof VerifyUnitMixTypeItem]}
                  </div>
                </>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="self-center">
        <Button
          variant="contained"
          onClick={handleAddUnit}
          color="secondary"
          className="mx-auto flex items-center rounded bg-[#F528A9] px-[63px] py-8 text-base  font-semibold leading-5 tracking-[.4px]"
        >
          Add Unit
        </Button>
      </div>
      {/* <div className="flex w-full flex-row items-center justify-start gap-4">
        {['Type', '# of Units', 'Upload Floor Plan'].map((item) => (
          <div key={item} className="w-1/3">
            <Typography
              variant="body2"
              component="p"
              className="font-semibold leading-5 text-[#D4D5D9]"
            >
              {item}
            </Typography>
          </div>
        ))}
      </div> */}
      {/* {data.map((item) => (
        <div
          key={item.id}
          className="flex w-full flex-row items-start justify-start gap-4"
        >
          <div className="w-1/3">
            <OutlinedInput
              placeholder="Input Type"
              value={item.type}
              onChange={(value) => handleChange({ ...item, type: value })}
              helperText={
                isCheckValidation && (!item.type || item.type?.trim() === '')
                  ? 'Please input type'
                  : undefined
              }
              inputProps={{
                type: 'text',
              }}
            />
          </div>
          <div className="flex w-1/3 flex-row justify-start">
            <div className="w-16">
              <OutlinedInput
                placeholder="10"
                value={item.units}
                onChange={(value) =>
                  handleChange({
                    ...item,
                    units: Number.isNaN(+value) ? 0 : +value,
                  })
                }
                helperText={
                  isCheckValidation && (!item.units || item.units <= 0)
                    ? 'Please input units'
                    : undefined
                }
                inputProps={{
                  type: 'text',
                }}
              />
            </div>
          </div>
          <div className="flex w-1/3 flex-row items-center justify-center">
            <FileUploadButton
              accept="image/png, image/gif, image/jpeg"
              filename={item.plan ? item.plan.name : undefined}
              onSelect={(file) => {
                handleChange({ ...item, plan: file });
              }}
              helperText={
                isCheckValidation && !item.plan
                  ? 'Please select plan'
                  : undefined
              }
            />
          </div>
        </div>
      ))} */}
    </StepFormWrapper>
  );
}
