/* eslint-disable no-continue */
import { useEffect, useState, useContext, useCallback, ReactNode } from 'react';
import { useParams } from 'react-router-dom';
import { Stack, Modal, Box, Typography } from '@mui/material';

import { AppContextProvider } from '@/shared/context/AppContextProvider';
import { useUIContext, useLoading } from '@/shared/context/UIContextProvider';
import { useAlert } from '@/contexts/Alert/AlertContext';

import {
  ActionItem,
  Inspection,
  ActionItemPayload,
  AssignInspectorPayload,
  CheckInOnProgressActionPayload,
  ReviewActionPayload,
  ReportPlanActionPayload,
  Project,
  ScheduleActionPayload,
  SendRequestActionPayload,
  ActionItemCategory,
  Unit,
} from '@/shared/interfaces/Project';
import {
  getProjectById,
  getUnitById,
  getActionsByUnitId,
  saveActionItem,
  saveActionItemPayload,
  getActionItemPayload,
  getInspectionsByUnitId,
  saveInspection,
} from '@/shared/data/data_connector';

import { convertPseudoDateToRealDate } from '@/helpers/common';
import { actionTitles } from '@/shared/constants';
import { createUnitAction } from '@/helpers/actions';
import { getConditionReportItemTemplate } from '@/components/LeaseLifecycleBar/LeaseLifecycleModal/ScheduleInspectionModal';

import { UnitD3Model } from '@/components/UnitD3Model/UnitD3Model';
import { UnitOverview } from '@/components/UnitOverview/UnitOverview';
import { UnitTabs, tabList } from '@/components/UnitTabs/UnitTabs';
import { Breadcrumbs } from '@/components/shared/Breadcrumbs/Breadcrumbs';
import { UnitModalContent } from '@/components/ActionModals/units/UnitModalContent';

import { ActionsTabContent } from '@/components/UnitTabs/ActionsTabContent';
import { InspectionTabContent } from '@/components/UnitTabs/InspectionTabContent';

const oneMonthGap = 31 * 24 * 60 * 60 * 1000;
const threeDaysGap = 3 * 24 * 60 * 60 * 1000;
const sevenDaysGap = 7 * 24 * 60 * 60 * 1000;

export default function UnitPage() {
  const { projectId, buildingId, unitId } = useParams<{
    projectId: string;
    buildingId: string;
    unitId: string;
  }>();

  const { setLastSelectedUnitPage } = useContext(AppContextProvider);
  const { setLeaseLifecycle } = useUIContext();
  const { showAlert } = useAlert();
  const { createLoading } = useLoading();

  const [project, setProject] = useState<Project | null>(null);
  const [unit, setUnit] = useState<Unit | null>(null);
  const [actions, setActions] = useState<ActionItem[]>([]);
  const [inspections, setInspections] = useState<Inspection[]>([]);

  const [tabKey, setTabKey] = useState<string>(tabList[0].tabId);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedActionId, setSelectedActionId] = useState<string | null>(null);

  const handleSaveAction = useCallback(
    async (actionItem: ActionItem, payload?: unknown) => {
      setActions((prev) => {
        const exist = prev.find((item) => item.id === actionItem.id);

        if (exist) {
          return [
            ...prev.map((item) => {
              if (item.id === actionItem.id) {
                return actionItem;
              }

              return item;
            }),
          ];
        }

        return [actionItem, ...prev];
      });

      await saveActionItem(actionItem);

      if (payload) {
        await saveActionItemPayload({
          id: actionItem.id,
          payload,
        });
      }
    },
    []
  );

  const handleSaveInspection = useCallback(
    async (inspection: Inspection) => {
      if (!projectId || !unitId) {
        return;
      }

      setInspections((prev) => {
        const exist = prev.find((item) => item.id === inspection.id);

        if (exist) {
          return [
            ...prev.map((item) => {
              if (item.id === inspection.id) {
                return inspection;
              }

              return item;
            }),
          ];
        }

        return [inspection, ...prev];
      });

      await saveInspection(projectId, unitId, inspection);
    },
    [projectId, unitId]
  );

  const handleInspectionRequiredEvent = useCallback(
    (isReinspection: boolean) => {
      if (!unit || !projectId || !buildingId || !unitId) {
        return;
      }

      const createUnitActionByTitle = (title: string) => {
        return createUnitAction({
          projectId,
          buildingId: +buildingId,
          unitId,
          title,
          description: '',
          category: 'inspect',
        });
      };

      const assignInspectorAction = createUnitActionByTitle(
        actionTitles.assignInspector
      );
      const scheduleInspectionAction = createUnitActionByTitle(
        actionTitles.scheduleInspection
      );
      const planInspectionAction = createUnitActionByTitle(
        actionTitles.planInspectionItems
      );

      const actionIds = [
        assignInspectorAction.id,
        scheduleInspectionAction.id,
        planInspectionAction.id,
      ];

      const assignInspectorPayload: AssignInspectorPayload = {
        relatedActionIds: actionIds,
        inspectorId: null,
        isReinspection,
      };

      const scheduleActionPayload: ScheduleActionPayload = {
        relatedActionIds: actionIds,
        date: null,
        isReinspection,
      };

      const planInspectionPayload: ReportPlanActionPayload = {
        relatedActionIds: actionIds,
        data: getConditionReportItemTemplate(
          unit.numBedrooms,
          unit.numBathrooms
        ),
        isReinspection,
        inspectionId: null,
      };

      (
        [
          [assignInspectorAction, assignInspectorPayload],
          [scheduleInspectionAction, scheduleActionPayload],
          [planInspectionAction, planInspectionPayload],
        ] as [ActionItem, unknown][]
      ).forEach((data) => handleSaveAction(data[0], data[1]));
    },
    [buildingId, handleSaveAction, projectId, unit, unitId]
  );

  const handleOverdueEvent = useCallback(
    (
      actionCategory: ActionItemCategory,
      title: string,
      inspectionId: string,
      isReinspection: boolean
    ) => {
      if (!unit || !projectId || !buildingId || !unitId) {
        return;
      }

      const checkAction = createUnitAction({
        projectId,
        buildingId: +buildingId,
        unitId,
        title,
        description: '',
        category: actionCategory,
      });

      const checkPayload: CheckInOnProgressActionPayload = {
        inspectionId,
        isReinspection,
      };

      handleSaveAction(checkAction, checkPayload);
    },
    [buildingId, handleSaveAction, projectId, unit, unitId]
  );

  useEffect(() => {
    if (projectId && buildingId && unitId) {
      setLastSelectedUnitPage({
        projectId,
        unitId,
      });

      const unitLoader = createLoading();

      unitLoader.startLoading({ title: 'Loading Unit...' });

      getUnitById(projectId, unitId).then((value) => {
        unitLoader.stopLoading();

        if (value) {
          setUnit(value);
        } else {
          showAlert('Unit not exists!', 'error');
        }
      });

      const projectLoader = createLoading();

      projectLoader.startLoading({ title: 'Loading Project...' });

      getProjectById(projectId).then((_project) => {
        projectLoader.stopLoading();
        setProject(_project);
      });

      const actionLoader = createLoading();

      actionLoader.startLoading({ title: 'Loading actions...' });

      getActionsByUnitId(projectId, +buildingId, unitId).then((value) => {
        actionLoader.stopLoading();
        setActions(value);
      });

      const inspectionLoader = createLoading();

      inspectionLoader.startLoading({ title: 'Loading inspections...' });

      getInspectionsByUnitId(projectId, unitId).then((value) => {
        inspectionLoader.stopLoading();
        setInspections(value);
      });
    } else {
      showAlert(
        'There is something wrong, please check your connectivity!',
        'error'
      );
    }
  }, [
    projectId,
    buildingId,
    showAlert,
    unitId,
    createLoading,
    setLastSelectedUnitPage,
  ]);

  // trigger inspection required event
  useEffect(() => {
    if (!unit || !projectId || !buildingId || !unitId || !unit.leaseEndDate) {
      return;
    }

    const today = new Date();
    const leaseEndDate = convertPseudoDateToRealDate(unit.leaseEndDate);

    if (!leaseEndDate) {
      return;
    }

    const leaseEndMonthAgoDate = new Date(leaseEndDate.getTime() - oneMonthGap);

    if (leaseEndMonthAgoDate > today) {
      // It is not a month ago from today to rentEndDate.
      return;
    }

    const exist = actions.find((action) => {
      if (
        action.title === actionTitles.scheduleInspection &&
        action.status === 'active'
      ) {
        return true;
      }

      const actionCreateDate = convertPseudoDateToRealDate(action.createDate);

      if (actionCreateDate && actionCreateDate > leaseEndMonthAgoDate) {
        return true;
      }

      return false;
    });

    if (exist) {
      return;
    }

    handleInspectionRequiredEvent(false);
  }, [
    unit,
    unitId,
    projectId,
    buildingId,
    actions,
    handleInspectionRequiredEvent,
  ]);

  // trigger inspection overdue event
  useEffect(() => {
    if (!unit || !projectId || !buildingId || !unitId) {
      return;
    }

    const today = new Date();
    const threeDaysAgo = new Date(today.getTime() - threeDaysGap);

    (async () => {
      const {
        lastSendInspectionRequest,
        lastCheckInOnInspectionProgress,
        lastInspectionReview,
      } = actions.reduce<{
        lastSendInspectionRequest: ActionItem | null;
        lastCheckInOnInspectionProgress: ActionItem | null;
        lastInspectionReview: ActionItem | null;
      }>(
        (acc, action) => {
          const createDate = convertPseudoDateToRealDate(action.createDate);

          if (!createDate) {
            return {
              ...acc,
            };
          }

          if (action.title === actionTitles.checkInOnInspectionProgress) {
            if (!acc.lastCheckInOnInspectionProgress) {
              return {
                ...acc,
                lastCheckInOnInspectionProgress: action,
              };
            }

            const lastCheckInOnInspectionProgressCrateDate =
              convertPseudoDateToRealDate(
                acc.lastCheckInOnInspectionProgress.createDate
              );

            if (!lastCheckInOnInspectionProgressCrateDate) {
              return {
                ...acc,
                lastCheckInOnInspectionProgress: action,
              };
            }

            if (createDate > lastCheckInOnInspectionProgressCrateDate) {
              return {
                ...acc,
                lastCheckInOnInspectionProgress: action,
              };
            }
          } else if (
            action.title === actionTitles.sendInspectionRequest &&
            action.status === 'done'
          ) {
            if (!acc.lastSendInspectionRequest) {
              return {
                ...acc,
                lastSendInspectionRequest: action,
              };
            }

            const lastSendInspectionCrateDate = convertPseudoDateToRealDate(
              acc.lastSendInspectionRequest.createDate
            );

            if (!lastSendInspectionCrateDate) {
              return {
                ...acc,
                lastSendInspectionRequest: action,
              };
            }

            if (createDate > lastSendInspectionCrateDate) {
              return {
                ...acc,
                lastSendInspectionRequest: action,
              };
            }
          } else if (action.title === actionTitles.reviewInspectionReport) {
            if (!acc.lastInspectionReview) {
              return {
                ...acc,
                lastInspectionReview: action,
              };
            }

            const lastInspectionReviewCrateDate = convertPseudoDateToRealDate(
              acc.lastInspectionReview.createDate
            );

            if (!lastInspectionReviewCrateDate) {
              return {
                ...acc,
                lastInspectionReview: action,
              };
            }

            if (createDate > lastInspectionReviewCrateDate) {
              return {
                ...acc,
                lastInspectionReview: action,
              };
            }
          }

          return {
            ...acc,
          };
        },
        {
          lastSendInspectionRequest: null,
          lastCheckInOnInspectionProgress: null,
          lastInspectionReview: null,
        }
      );

      let sendActionItemPayload: ActionItemPayload | null = null;
      let checkActionItemPayload: ActionItemPayload | null = null;
      let reviewActionItemPayload: ActionItemPayload | null = null;

      if (lastSendInspectionRequest) {
        sendActionItemPayload = await getActionItemPayload(
          lastSendInspectionRequest.id
        );
      }

      if (lastCheckInOnInspectionProgress) {
        checkActionItemPayload = await getActionItemPayload(
          lastCheckInOnInspectionProgress.id
        );
      }

      if (lastInspectionReview) {
        reviewActionItemPayload = await getActionItemPayload(
          lastInspectionReview.id
        );
      }

      if (sendActionItemPayload) {
        const sendPayload =
          sendActionItemPayload.payload as SendRequestActionPayload;

        if (!sendPayload.inspectionId) {
          return;
        }

        if (checkActionItemPayload && reviewActionItemPayload) {
          const checkPayload =
            checkActionItemPayload.payload as CheckInOnProgressActionPayload;
          const reviewPayload =
            reviewActionItemPayload.payload as ReviewActionPayload;

          // already triggered
          if (
            sendPayload.inspectionId === checkPayload.inspectionId ||
            sendPayload.inspectionId === reviewPayload.inspectionId
          ) {
            return;
          }
        } else if (checkActionItemPayload && !reviewActionItemPayload) {
          const checkPayload =
            checkActionItemPayload.payload as CheckInOnProgressActionPayload;

          // already triggered
          if (sendPayload.inspectionId === checkPayload.inspectionId) {
            return;
          }
        } else if (!checkActionItemPayload && reviewActionItemPayload) {
          const reviewPayload =
            reviewActionItemPayload.payload as ReviewActionPayload;

          // already triggered
          if (sendPayload.inspectionId === reviewPayload.inspectionId) {
            return;
          }
        }

        const scheduleActionItemPayload = await getActionItemPayload(
          sendPayload.scheduleInspectionId
        );

        if (!scheduleActionItemPayload) {
          return;
        }

        const schedulePayload =
          scheduleActionItemPayload.payload as ScheduleActionPayload;

        if (!schedulePayload.date) {
          return;
        }

        const schedulePayloadDate = convertPseudoDateToRealDate(
          schedulePayload.date
        );

        // Still have to wait 3 days from due date
        if (!schedulePayloadDate || schedulePayloadDate >= threeDaysAgo) {
          return;
        }

        // Trigger check in on inspection progress action
        handleOverdueEvent(
          'lease',
          actionTitles.checkInOnInspectionProgress,
          sendPayload.inspectionId,
          sendPayload.isReinspection
        );
      }
    })();
  }, [actions, buildingId, handleOverdueEvent, projectId, unit, unitId]);

  // trigger make ready overdue event
  useEffect(() => {
    if (!unit || !projectId || !buildingId || !unitId) {
      return;
    }

    const today = new Date();
    const sevenDaysAgo = new Date(today.getTime() - sevenDaysGap);

    (async () => {
      const {
        lastSendMakeReadyRequest,
        lastCheckInOnMakeReadyProgress,
        lastMakeReadyReview,
      } = actions.reduce<{
        lastSendMakeReadyRequest: ActionItem | null;
        lastCheckInOnMakeReadyProgress: ActionItem | null;
        lastMakeReadyReview: ActionItem | null;
      }>(
        (acc, action) => {
          const createDate = convertPseudoDateToRealDate(action.createDate);

          if (!createDate) {
            return {
              ...acc,
            };
          }

          if (action.title === actionTitles.checkInOnMakeReadyProgress) {
            if (!acc.lastCheckInOnMakeReadyProgress) {
              return {
                ...acc,
                lastCheckInOnMakeReadyProgress: action,
              };
            }

            const lastCheckInOnMakeReadyProgressCrateDate =
              convertPseudoDateToRealDate(
                acc.lastCheckInOnMakeReadyProgress.createDate
              );

            if (!lastCheckInOnMakeReadyProgressCrateDate) {
              return {
                ...acc,
                lastCheckInOnMakeReadyProgress: action,
              };
            }

            if (createDate > lastCheckInOnMakeReadyProgressCrateDate) {
              return {
                ...acc,
                lastCheckInOnMakeReadyProgress: action,
              };
            }
          } else if (
            action.title === actionTitles.sendMakeReadyRequest &&
            action.status === 'done'
          ) {
            if (!acc.lastSendMakeReadyRequest) {
              return {
                ...acc,
                lastSendMakeReadyRequest: action,
              };
            }

            const lastSendMakeReadyCrateDate = convertPseudoDateToRealDate(
              acc.lastSendMakeReadyRequest.createDate
            );

            if (!lastSendMakeReadyCrateDate) {
              return {
                ...acc,
                lastSendMakeReadyCrateDate: action,
              };
            }

            if (createDate > lastSendMakeReadyCrateDate) {
              return {
                ...acc,
                lastSendMakeReadyCrateDate: action,
              };
            }
          } else if (action.title === actionTitles.reviewMakeReadyReport) {
            if (!acc.lastMakeReadyReview) {
              return {
                ...acc,
                lastMakeReadyReview: action,
              };
            }

            const lastMakeReadyReviewCrateDate = convertPseudoDateToRealDate(
              acc.lastMakeReadyReview.createDate
            );

            if (!lastMakeReadyReviewCrateDate) {
              return {
                ...acc,
                lastMakeReadyReview: action,
              };
            }

            if (createDate > lastMakeReadyReviewCrateDate) {
              return {
                ...acc,
                lastMakeReadyReview: action,
              };
            }
          }

          return {
            ...acc,
          };
        },
        {
          lastSendMakeReadyRequest: null,
          lastCheckInOnMakeReadyProgress: null,
          lastMakeReadyReview: null,
        }
      );

      let sendActionItemPayload: ActionItemPayload | null = null;
      let checkActionItemPayload: ActionItemPayload | null = null;
      let reviewActionItemPayload: ActionItemPayload | null = null;

      if (lastSendMakeReadyRequest) {
        sendActionItemPayload = await getActionItemPayload(
          lastSendMakeReadyRequest.id
        );
      }

      if (lastCheckInOnMakeReadyProgress) {
        checkActionItemPayload = await getActionItemPayload(
          lastCheckInOnMakeReadyProgress.id
        );
      }

      if (lastMakeReadyReview) {
        reviewActionItemPayload = await getActionItemPayload(
          lastMakeReadyReview.id
        );
      }

      if (sendActionItemPayload) {
        const sendPayload =
          sendActionItemPayload.payload as SendRequestActionPayload;

        if (!sendPayload.inspectionId) {
          return;
        }

        if (checkActionItemPayload && reviewActionItemPayload) {
          const checkPayload =
            checkActionItemPayload.payload as CheckInOnProgressActionPayload;
          const reviewPayload =
            reviewActionItemPayload.payload as ReviewActionPayload;

          // already triggered
          if (
            sendPayload.inspectionId === checkPayload.inspectionId ||
            sendPayload.inspectionId === reviewPayload.inspectionId
          ) {
            return;
          }
        } else if (checkActionItemPayload && !reviewActionItemPayload) {
          const checkPayload =
            checkActionItemPayload.payload as CheckInOnProgressActionPayload;

          // already triggered
          if (sendPayload.inspectionId === checkPayload.inspectionId) {
            return;
          }
        } else if (!checkActionItemPayload && reviewActionItemPayload) {
          const reviewPayload =
            reviewActionItemPayload.payload as ReviewActionPayload;

          // already triggered
          if (sendPayload.inspectionId === reviewPayload.inspectionId) {
            return;
          }
        }

        const scheduleActionItemPayload = await getActionItemPayload(
          sendPayload.scheduleInspectionId
        );

        if (!scheduleActionItemPayload) {
          return;
        }

        const schedulePayload =
          scheduleActionItemPayload.payload as ScheduleActionPayload;

        if (!schedulePayload.date) {
          return;
        }

        const schedulePayloadDate = convertPseudoDateToRealDate(
          schedulePayload.date
        );

        // Still have to wait 3 days from due date
        if (!schedulePayloadDate || schedulePayloadDate >= sevenDaysAgo) {
          return;
        }

        // Trigger check in on inspection progress action
        handleOverdueEvent(
          'makeReady',
          actionTitles.checkInOnMakeReadyProgress,
          sendPayload.inspectionId,
          sendPayload.isReinspection
        );
      }
    })();
  }, [actions, buildingId, handleOverdueEvent, projectId, unit, unitId]);

  useEffect(() => {
    setLeaseLifecycle({ mode: 'none' });
  }, [setLeaseLifecycle]);

  const handleClickActionItem = (actionId: string) => {
    setSelectedActionId(actionId);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedActionId(null);
  };

  const handleChangeModal = (open: boolean) => {
    setIsModalOpen(open);
  };

  const handleClickNewInspection = () => {
    handleInspectionRequiredEvent(false);
  };

  const handleReInspectionAction = () => {
    handleInspectionRequiredEvent(true);
  };

  const handleCancelActionItems = (ids: string[]) => {
    ids.forEach((id) => {
      const action = actions.find((item) => item.id === id);

      if (!action) {
        return;
      }

      saveActionItem({
        ...action,
        status: 'ignored',
      });
      handleSaveAction({ ...action, status: 'ignored' });
    });

    setActions((prev) => [
      ...prev.map((item) => {
        if (ids.includes(item.id)) {
          return {
            ...item,
            status: 'ignored',
          } as ActionItem;
        }

        return item;
      }),
    ]);
  };

  const paths = [
    {
      label: 'ACME Portfolio',
      href: '/portfolio',
    },
    {
      label: project?.name || 'Building',
      href: `/projects/${project?.id}/${project?.buildings[0].id}`,
    },
    {
      label: unit?.name || unitId || 'Unit',
      href: window.location.href,
    },
  ];

  const tabContent: Record<string, ReactNode> = {
    actions: (
      <ActionsTabContent
        actions={actions}
        onClickNewInspection={handleClickNewInspection}
        onClickActionItem={handleClickActionItem}
      />
    ),
    inspection:
      unit && projectId && unitId ? (
        <InspectionTabContent
          unitName={unit.name || unit.id}
          inspections={inspections}
          onSaveAction={handleSaveAction}
          onSaveInspection={handleSaveInspection}
          onReinspectAction={handleReInspectionAction}
          reviewInspectionActions={actions.filter(
            (action) =>
              action.title === actionTitles.reviewInspectionReport &&
              action.status === 'active'
          )}
        />
      ) : null,
    makeReady: (
      <Typography variant="body1" className="text-gray-400">
        Coming soon...
      </Typography>
    ),
    lease: (
      <Typography variant="body1" className="text-gray-400">
        Coming soon...
      </Typography>
    ),
  };

  return (
    <Stack gap="24px" className="w-full min-w-[470px]">
      <Stack gap="24px" className="p-24 pb-0">
        <Breadcrumbs paths={paths} />

        {unit && <UnitOverview unit={unit} />}
      </Stack>

      <UnitTabs tabKey={tabKey} setTabKey={setTabKey} />

      <Stack direction="row" className="p-24 pt-0" gap="16px ">
        <Stack className="max-h-[calc(100vh-340px)]">
          {tabContent[tabKey]}
        </Stack>

        <Stack
          direction="row"
          gap="24px"
          className="h-[calc(100vh-336px)] flex-1 overflow-hidden rounded-[10px]"
        >
          {unit && project?.buildings[0].modelPath ? (
            <UnitD3Model
              buildingModelPath={project?.buildings[0].modelPath}
              unit={unit}
            />
          ) : null}
        </Stack>
      </Stack>

      <Modal open={isModalOpen} onClose={handleCloseModal}>
        <Box
          component="div"
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-[10px] border border-stone-200 border-opacity-[0.15] shadow outline-none"
        >
          {unit && selectedActionId ? (
            <UnitModalContent
              unitName={unit.name || unit.id}
              actionId={selectedActionId}
              onChangeModalOpen={handleChangeModal}
              onSaveAction={handleSaveAction}
              onSaveInspection={handleSaveInspection}
              onCancelAction={handleCancelActionItems}
              onReinspectionAction={handleReInspectionAction}
            />
          ) : null}
        </Box>
      </Modal>
    </Stack>
  );
}
