import { useState, useMemo, useCallback } from 'react';
import { Stack, Typography, Button, Popper, Modal } from '@mui/material';

import { InspectSubState, LeaseLifecycle } from '@/shared/enums';
import { ConditionReportItem, Inspection } from '@/shared/interfaces/Project';

import { LeaseLifecycleModalContainer } from './LeaseLifecycleModalContainer';
import { ConditionReportAccordion } from './ConditionReportAccordion';

export type ConditionReportModalProps = {
  unitName: string;
  open: boolean;
  anchorEl: HTMLElement | null;
  onClose(): void;
  inspection: Inspection;
  onChangeInspection(inspection: Inspection): void;
};

export function ConditionReportModal({
  unitName,
  open,
  anchorEl,
  onClose,
  inspection,
  onChangeInspection,
}: ConditionReportModalProps) {
  const [value, setValue] = useState<Inspection>(inspection);
  const [selectedImages, setSelectedImages] = useState<string[]>([]);
  const [imageAnchorEl, setImageAnchorEl] = useState<HTMLElement | null>(null);
  const [image, setImage] = useState<string | null>(null);

  const conditionReportsByRoomType = useMemo(() => {
    const conditionMap: Record<string, ConditionReportItem[]> = {};

    value.conditionReport.forEach((report) => {
      const arr = conditionMap[report.roomType];

      if (arr) {
        arr.push(report);
      } else {
        conditionMap[report.roomType] = [report];
      }
    });

    return Object.keys(conditionMap)
      .sort()
      .map((key) => ({
        roomType: key,
        conditionReport: conditionMap[key],
      }));
  }, [value]);

  const handleChangeConditionReport = useCallback(
    (conditionReport: ConditionReportItem) => {
      setValue((prev) => ({
        ...prev,
        conditionReport: prev.conditionReport.map((report) => {
          if (
            report.name === conditionReport.name &&
            report.roomType === conditionReport.roomType
          ) {
            return conditionReport;
          }

          return report;
        }),
      }));
    },
    []
  );

  const handleChangeImages = useCallback(
    (images: string[], anchor: HTMLElement | null) => {
      setImageAnchorEl(anchor);
      setSelectedImages(images);
    },
    []
  );

  const handleClickImage = (img: string) => {
    setImage(img);
  };

  const handleCloseImage = () => {
    setImage(null);
  };

  const handleProcurement = () => {
    onChangeInspection(value);
  };

  return (
    <LeaseLifecycleModalContainer
      variant="popper"
      state={LeaseLifecycle.INSPECT}
      subState={InspectSubState.ConditionReport}
      unitName={unitName}
      open={open}
      anchorEl={anchorEl}
      onClose={onClose}
    >
      <Stack gap="5px">
        <Stack direction="row" alignItems="center">
          <Typography
            variant="caption"
            color="text.white"
            className="pl-[80px] text-center"
          >
            Amount
          </Typography>
          <Typography
            variant="caption"
            color="text.white"
            className="pl-[15px] text-center"
          >
            Condition
          </Typography>
          <Typography
            variant="caption"
            color="text.white"
            className="pl-[25px] text-center"
          >
            Notes
          </Typography>
        </Stack>

        {conditionReportsByRoomType.map((reports) => (
          <ConditionReportAccordion
            key={reports.roomType}
            roomType={reports.roomType}
            conditionReports={reports.conditionReport}
            onChangeConditionReport={handleChangeConditionReport}
            onChangeImages={handleChangeImages}
          />
        ))}
      </Stack>

      <Button
        variant="contained"
        onClick={handleProcurement}
        color="secondary"
        className="mx-auto w-[150px] bg-[rgba(245,40,169,0.60)]"
        disabled={value === null}
      >
        Procurement
      </Button>

      <Popper
        open={Boolean(imageAnchorEl)}
        anchorEl={imageAnchorEl}
        placement="right-start"
        sx={{ zIndex: 1201 }}
      >
        <Stack
          gap="5px"
          className="max-h-[200px] overflow-y-auto rounded-[14px] border-[5px] border-[#2F0D27] p-[5px]"
        >
          {selectedImages.length === 0 ? (
            <Typography variant="caption" color="text.white">
              No images
            </Typography>
          ) : null}
          {selectedImages.map((item) => (
            <Stack
              key={item}
              sx={{ cursor: 'pointer' }}
              onClick={() => handleClickImage(item)}
            >
              <img src={item} width={55} height={37} />
            </Stack>
          ))}
        </Stack>
      </Popper>

      <Modal open={Boolean(image)} onClose={handleCloseImage}>
        <img
          src={image!}
          className="absolute left-1/2 top-1/2 h-[500px] -translate-x-1/2 -translate-y-1/2"
        />
      </Modal>
    </LeaseLifecycleModalContainer>
  );
}
