/* eslint-disable no-continue */
import { useEffect, useState, useContext, useCallback, ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Stack, Modal, Box, ButtonBase, Button } from '@mui/material';

import { AppContextProvider } from '@/shared/context/AppContextProvider';
import { useLoading, useUIContext } from '@/shared/context/UIContextProvider';
import { useAlert } from '@/contexts/Alert/AlertContext';
import { useAuth } from '@/shared/context/AuthProvider';

import {
  ActionItem,
  Inspection,
  Project,
  ActionItemCategory,
  Unit,
  AssignInspectorPayload,
  ScheduleInspectionActionPayload,
  ReportInspectionPlanActionPayload,
  CheckInOnInspectionProgressActionPayload,
  AssignTeamPayload,
  ScheduleMakeReadyActionPayload,
  ReportMakeReadyPlanActionPayload,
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
  findConsiderNewInspectionAction,
  findScheduledInspection,
  findDraftInspections,
  findCheckInOnInspectionProgressActions,
  findActionItemsByUnitIdAndTitle,
  createNewInspection,
  findActionItemsByUnitIdAndCategory,
  updateUnit,
} from '@/shared/data/data_connector';

import { InspectionStatus, LeaseLifecycle } from '@/shared/enums';
import { convertPseudoDateToRealDate } from '@/helpers/common';
import { actionTitles } from '@/shared/constants';
import { createUnitAction } from '@/helpers/actions';
import { getConditionReportItemTemplate } from '@/components/LeaseLifecycleBar/LeaseLifecycleModal/ScheduleInspectionModal';
import AppIcon from '@/components/shared/AppIcon/AppIcon';
import { TabListItem, Tabs } from '@/components/shared/Tabs/Tabs';

import { UnitD3Model } from '@/components/UnitD3Model/UnitD3Model';
import { UnitOverview } from '@/components/UnitOverview/UnitOverview';

import { Breadcrumbs } from '@/components/shared/Breadcrumbs/Breadcrumbs';
import { UnitModalContent } from '@/components/ActionModals/units/UnitModalContent';

import { TodoTabContent } from '@/components/UnitTabs/Todo/TodoTabContent';
import { ReportsTabContent } from '@/components/UnitTabs/ReportsTabContent';

import { FilesTabContent } from '@/components/UnitTabs/FilesTabContent';
import the3dAppData from '@/pages/the3dAppData';
import { FloorPlanView } from '@/components/UnitTabs/FloorPlanView';
import { UnitMixEditModal } from '@/components/UnitTabs/UnitMixEditModal';

const oneMonthGap = 31 * 24 * 60 * 60 * 1000;
const threeDaysGap = 3 * 24 * 60 * 60 * 1000;

const tabList: TabListItem[] = [
  {
    tabId: 'todos',
    label: 'To Do',
    iconName: 'actions',
  },
  {
    tabId: 'reports',
    label: 'Reports',
    iconName: 'file',
  },
  {
    tabId: 'files',
    label: 'Files',
    iconName: 'file',
  },
];

export default function UnitPage() {
  const { projectId, buildingId, unitId } = useParams<{
    projectId: string;
    buildingId: string;
    unitId: string;
  }>();

  const { setLastSelectedUnitPage } = useContext(AppContextProvider);
  const { selectedOption, userData, isEditMode } = useAuth();

  const { showAlert } = useAlert();
  const { createLoading } = useLoading();
  const { openConfirm } = useUIContext();

  const [project, setProject] = useState<Project | null>(null);
  const [unit, setUnit] = useState<Unit | null>(null);
  const [actions, setActions] = useState<ActionItem[]>([]);
  const [inspections, setInspections] = useState<Inspection[]>([]);

  const [tabKey, setTabKey] = useState<string>(tabList[0].tabId);
  const [selectedActionId, setSelectedActionId] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isUnitMixModalOpen, setIsUnitMixModalOpen] = useState(false);
  const [isFloorPlanModalOpen, setIsFloorPlanModalOpen] = useState(false);

  const handleUpdateUnit = useCallback(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async (updateData: Record<string, any>) => {
      if (!projectId || !unitId) {
        return;
      }

      await updateUnit(projectId, unitId, updateData);

      setUnit((old) => {
        if (!old) {
          return null;
        }

        const newUnit: Record<string, unknown> = { ...old };
        Object.keys(updateData).forEach((key) => {
          newUnit[key] = updateData[key];
        });

        return newUnit as Unit;
      });
    },
    [projectId, unitId]
  );

  const handleSaveAction = useCallback(
    async (actionItem: ActionItem, payload?: unknown) => {
      if (!unit) {
        return;
      }

      await saveActionItem(actionItem);

      if (payload) {
        await saveActionItemPayload({
          id: actionItem.id,
          payload,
        });
      }

      if (
        ['inspect', 'makeReady', 'lease'].includes(actionItem.category) &&
        ['done', 'ignored'].includes(actionItem.status)
      ) {
        let currentStatus: LeaseLifecycle[] = [];

        const statusByCategory = {
          inspect: LeaseLifecycle.INSPECT,
          makeReady: LeaseLifecycle.TURNOVER,
          lease: LeaseLifecycle.LEASE,
        };

        if (Array.isArray(unit.currentState)) {
          currentStatus = [
            ...unit.currentState.filter(
              (item) =>
                item !==
                statusByCategory[
                  actionItem.category as keyof typeof statusByCategory
                ]
            ),
          ];
        } else {
          currentStatus =
            unit.currentState &&
            unit.currentState !==
              statusByCategory[
                actionItem.category as keyof typeof statusByCategory
              ]
              ? [unit.currentState]
              : [];
        }

        if (actionItem.status === 'done') {
          currentStatus.push(
            statusByCategory[
              actionItem.category as keyof typeof statusByCategory
            ]
          );
        }

        handleUpdateUnit({
          currentState: currentStatus,
        });
      }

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
    },
    [handleUpdateUnit, unit]
  );

  const handleSaveInspection = useCallback(
    async (inspection: Inspection): Promise<string | null> => {
      if (!projectId || !unitId) {
        return null;
      }
      let newId: string | null = null;

      if (inspection.id === '') {
        newId = await createNewInspection(projectId, unitId, inspection);
        if (!newId) {
          showAlert(
            'There is something wrong, please check your connectivity!',
            'error'
          );
          return null;
        }

        inspection.id = newId;
      } else {
        await saveInspection(projectId, unitId, inspection);
        newId = inspection.id;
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

      return newId;
    },
    [projectId, showAlert, unitId]
  );

  const handleInspectionRequiredEvent = useCallback(
    async (isReinspection: boolean) => {
      if (!unit || !projectId || !buildingId || !unitId) {
        return;
      }

      try {
        const inspectionId = await handleSaveInspection({
          id: '',
          unitId,
          buildingId: +buildingId,
          scheduledDate: null,
          actualDate: null,
          inspectorId: null,
          createDate: new Date(),
          updateDate: new Date(),
          status: InspectionStatus.Draft,
          conditionReport: getConditionReportItemTemplate(
            unit.numBedrooms,
            unit.numBathrooms
          ),
          notes: '',
        });

        if (inspectionId !== null) {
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
            inspectionId,
            isReinspection,
          };

          const scheduleActionPayload: ScheduleInspectionActionPayload = {
            relatedActionIds: actionIds,
            inspectionId,
            isReinspection,
          };

          const planInspectionPayload: ReportInspectionPlanActionPayload = {
            relatedActionIds: actionIds,
            isReinspection,
            inspectionId,
            data: getConditionReportItemTemplate(
              unit.numBedrooms,
              unit.numBathrooms
            ),
          };

          if (Array.isArray(unit.currentState)) {
            handleUpdateUnit({
              currentState: [
                ...unit.currentState.filter(
                  (item) => item !== LeaseLifecycle.INSPECT
                ),
                LeaseLifecycle.INSPECT,
              ],
            });
          } else {
            handleUpdateUnit({
              currentState:
                unit.currentState &&
                unit.currentState !== LeaseLifecycle.INSPECT
                  ? [unit.currentState, LeaseLifecycle.INSPECT]
                  : [LeaseLifecycle.INSPECT],
            });
          }

          (
            [
              [assignInspectorAction, assignInspectorPayload],
              [scheduleInspectionAction, scheduleActionPayload],
              [planInspectionAction, planInspectionPayload],
            ] as [ActionItem, unknown][]
          ).forEach((data) => handleSaveAction(data[0], data[1]));
        } else {
          showAlert(
            'There is something wrong, please check your connectivity!',
            'error'
          );
        }
      } catch (error) {
        console.error('Error handling inspection event:', error);
        showAlert(
          'An error occurred while handling the inspection event',
          'error'
        );
      }
    },
    [
      buildingId,
      handleSaveAction,
      handleSaveInspection,
      handleUpdateUnit,
      projectId,
      showAlert,
      unit,
      unitId,
    ]
  );

  const handleMakeReadyRequiredEvent = async () => {
    if (!projectId || !buildingId || !unitId || !unit) {
      return;
    }

    const scheduleActions = await findActionItemsByUnitIdAndTitle(
      projectId,
      +buildingId,
      unitId,
      actionTitles.scheduleMakeReady
    );
    const generateActions = await findActionItemsByUnitIdAndTitle(
      projectId,
      +buildingId,
      unitId,
      actionTitles.generateMakeReadyPlan
    );
    const assignActions = await findActionItemsByUnitIdAndTitle(
      projectId,
      +buildingId,
      unitId,
      actionTitles.assignTeam
    );

    const makeReadyActions = [
      ...scheduleActions,
      ...generateActions,
      ...assignActions,
    ];

    if (makeReadyActions.find((action) => action.status === 'active')) {
      const handleAction = async (value: boolean) => {
        if (value) {
          const promises = makeReadyActions
            .filter((action) => action.status === 'active')
            .map((data) =>
              handleSaveAction({
                ...data,
                status: 'ignored',
                updateDate: new Date(),
              })
            );

          await Promise.all(promises);

          handleMakeReadyRequiredEvent();
        }
      };

      openConfirm({
        title: 'Confirm',
        description:
          'Make Ready actions are already exists. Are you sure you want to override the previous actions and begin a new one?',
        onAction: handleAction,
      });

      return;
    }

    const createUnitActionByTitle = (title: string) => {
      return createUnitAction({
        projectId,
        buildingId: +buildingId,
        unitId,
        title,
        description: '',
        category: 'makeReady',
      });
    };

    const assignTeamAction = createUnitActionByTitle(actionTitles.assignTeam);
    const scheduleMakeReadyAction = createUnitActionByTitle(
      actionTitles.scheduleMakeReady
    );
    const generateMakeReadyPlanAction = createUnitActionByTitle(
      actionTitles.generateMakeReadyPlan
    );

    const actionIds = [
      assignTeamAction.id,
      scheduleMakeReadyAction.id,
      generateMakeReadyPlanAction.id,
    ];

    const assignTeamPayload: AssignTeamPayload = {
      relatedActionIds: actionIds,
      teamId: null,
    };

    const scheduleMakeReadyActionPayload: ScheduleMakeReadyActionPayload = {
      relatedActionIds: actionIds,
      scheduledDate: null,
    };

    const generateMakeReadyPlanPayload: ReportMakeReadyPlanActionPayload = {
      relatedActionIds: actionIds,
      data: getConditionReportItemTemplate(unit.numBedrooms, unit.numBathrooms),
    };

    if (Array.isArray(unit.currentState)) {
      handleUpdateUnit({
        currentState: [
          ...unit.currentState.filter(
            (item) => item !== LeaseLifecycle.TURNOVER
          ),
          LeaseLifecycle.TURNOVER,
        ],
      });
    } else {
      handleUpdateUnit({
        currentState:
          unit.currentState && unit.currentState !== LeaseLifecycle.TURNOVER
            ? [unit.currentState, LeaseLifecycle.TURNOVER]
            : [LeaseLifecycle.TURNOVER],
      });
    }

    (
      [
        [assignTeamAction, assignTeamPayload],
        [scheduleMakeReadyAction, scheduleMakeReadyActionPayload],
        [generateMakeReadyPlanAction, generateMakeReadyPlanPayload],
      ] as [ActionItem, unknown][]
    ).forEach((data) => handleSaveAction(data[0], data[1]));
  };

  const handleStartLeaseRequired = async () => {
    if (!projectId || !buildingId || !unitId || !unit) {
      return;
    }

    const leaseActions = await findActionItemsByUnitIdAndCategory(
      projectId,
      +buildingId,
      unitId,
      'lease'
    );

    if (leaseActions.find((action) => action.status === 'active')) {
      const handleAction = async (value: boolean) => {
        if (value === true) {
          const promises = leaseActions
            .filter((action) => action.status === 'active')
            .map((data) =>
              handleSaveAction({
                ...data,
                status: 'ignored',
                updateDate: new Date(),
              })
            );

          await Promise.all(promises);

          handleStartLeaseRequired();
        }
      };

      openConfirm({
        title: 'Confirm',
        description:
          'Lease actions are already exists. Are you sure you want to override the previous actions and begin a new one?',
        onAction: handleAction,
      });

      return;
    }

    const createUnitActionByTitle = (title: string) => {
      return createUnitAction({
        projectId,
        buildingId: +buildingId,
        unitId,
        title,
        description: '',
        category: 'lease',
      });
    };

    const generateMarketPackageAction = createUnitActionByTitle(
      actionTitles.generateMarketingPackage
    );

    handleSaveAction(generateMarketPackageAction);

    if (Array.isArray(unit.currentState)) {
      handleUpdateUnit({
        currentState: [
          ...unit.currentState.filter((item) => item !== LeaseLifecycle.LEASE),
          LeaseLifecycle.LEASE,
        ],
      });
    } else {
      handleUpdateUnit({
        currentState:
          unit.currentState && unit.currentState !== LeaseLifecycle.LEASE
            ? [unit.currentState, LeaseLifecycle.LEASE]
            : [LeaseLifecycle.LEASE],
      });
    }
  };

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

      const checkPayload: CheckInOnInspectionProgressActionPayload = {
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

  // trigger inspection time event
  useEffect(() => {
    (async () => {
      if (!unit || !projectId || !buildingId || !unitId || !unit.leaseEndDate) {
        return;
      }

      const today = new Date();
      const leaseEndDate = convertPseudoDateToRealDate(unit.leaseEndDate);

      if (!leaseEndDate) {
        return;
      }

      const leaseEndMonthAgoDate = new Date(
        leaseEndDate.getTime() - oneMonthGap
      );

      if (leaseEndMonthAgoDate > today) {
        // It is not a month ago from today to rentEndDate.
        return;
      }

      const tempActions = await findConsiderNewInspectionAction(
        projectId,
        +buildingId,
        unitId,
        leaseEndMonthAgoDate
      );

      // Already created consider a new inspection action item
      if (tempActions.length > 0) {
        return;
      }

      handleSaveAction(
        createUnitAction({
          projectId,
          buildingId: +buildingId,
          unitId,
          title: actionTitles.considerNewInspeciton,
          description: '',
          category: 'inspect',
        })
      );
    })();
  }, [buildingId, handleSaveAction, projectId, unit, unitId]);

  // trigger inspection overdue event
  useEffect(() => {
    (async () => {
      if (!unit || !projectId || !buildingId || !unitId) {
        return;
      }

      const today = new Date();
      const threeDaysAgo = new Date(today.getTime() - threeDaysGap);

      const scheduledInspection = await findScheduledInspection(
        projectId,
        unitId
      );

      if (!scheduledInspection) {
        return;
      }

      const scheduledDate = convertPseudoDateToRealDate(
        scheduledInspection.scheduledDate
      );

      if (!scheduledDate) {
        return;
      }

      if (scheduledDate > threeDaysAgo) {
        // It is not a inspection overdue
        return;
      }

      const checkInActions = await findCheckInOnInspectionProgressActions(
        projectId,
        +buildingId,
        unitId
      );
      const payloadPromises = checkInActions.map(async (action) =>
        getActionItemPayload(action.id)
      );

      const payloads = await Promise.all(payloadPromises);

      const exists = payloads.find((payload) => {
        if (!payload) {
          return false;
        }

        return (
          (payload.payload as CheckInOnInspectionProgressActionPayload)
            .inspectionId === scheduledInspection.id
        );
      });

      if (exists) {
        // already exists CheckInOnInspectionProgress Action Item
        return;
      }

      // Trigger check in on inspection progress action
      handleOverdueEvent(
        'inspect',
        actionTitles.checkInOnInspectionProgress,
        scheduledInspection.id,
        false
      );
    })();
  }, [buildingId, handleOverdueEvent, projectId, unit, unitId]);

  const handleClickActionItem = (actionId: string) => {
    setSelectedActionId(actionId);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedActionId(null);
  };

  const handleChangeModal = (open: boolean) => {
    if (open === false) {
      setSelectedActionId(null);
    }
    setIsModalOpen(open);
  };

  const handleOpenFloorPlanModal = () => {
    setIsFloorPlanModalOpen(true);
  };

  const handleCloseFloorPlanModal = () => {
    setIsFloorPlanModalOpen(false);
  };

  const handleOpenUnitMixEditModal = () => {
    setIsUnitMixModalOpen(true);
  };

  const handleCloseUnitMixEditModal = () => {
    setIsUnitMixModalOpen(false);
  };

  const handleClickNewInspection = async () => {
    if (!projectId || !buildingId || !unitId) {
      return;
    }

    const draftInspections = await findDraftInspections(projectId, unitId);

    if (draftInspections.length > 0) {
      showAlert('Draft inspection already exists!', 'info');
      return;
    }

    const tempActions = await findActionItemsByUnitIdAndTitle(
      projectId,
      +buildingId,
      unitId,
      actionTitles.considerNewInspeciton
    );

    const promises = tempActions
      .filter((action) => action.status === 'active')
      .map(async (action) => {
        return handleSaveAction({
          ...action,
          status: 'done',
        });
      });

    await Promise.all(promises);

    handleInspectionRequiredEvent(false);
  };

  const handleReInspectionAction = () => {
    handleInspectionRequiredEvent(true);
  };

  const handleMarkAsOccupied = async (payload?: {
    scheduledDate: Date;
    rent: number;
  }) => {
    if (!unit || !projectId || !unitId) {
      return;
    }

    const unitUpdate: Record<string, unknown> = {};

    if (payload) {
      unitUpdate.actualMoveInDate = payload.scheduledDate;
      unitUpdate.actualRent = payload.rent;
    }

    unitUpdate.currentState = [LeaseLifecycle.DONE];

    handleUpdateUnit(unitUpdate);

    actions
      .filter((action) => action.status === 'active')
      .forEach((action) =>
        handleSaveAction({
          ...action,
          status: 'ignored',
          updateDate: new Date(),
        })
      );

    const draftInspections = await findDraftInspections(projectId, unitId);

    draftInspections.forEach((draftInspection) =>
      handleSaveInspection({
        ...draftInspection,
        status: InspectionStatus.Denied,
        updateDate: new Date(),
      })
    );
  };

  const handleIgnoreActionItems = (ids: string[]) => {
    ids.forEach((id) => {
      const action = actions.find((item) => item.id === id);

      if (!action) {
        return;
      }

      handleSaveAction({
        ...action,
        status: 'ignored',
        updateDate: new Date(),
      });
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
      label:
        selectedOption.value !== 'all' ? selectedOption.label : 'Portfolio',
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
    todos: (
      <TodoTabContent
        projectId={projectId}
        buildingId={buildingId}
        unitId={unitId}
        actions={actions}
        onClickNewInspection={handleClickNewInspection}
        onClickActionItem={handleClickActionItem}
        onClickNewMakeReady={handleMakeReadyRequiredEvent}
        onClickNewLease={handleStartLeaseRequired}
        onMarkAsOccupied={handleMarkAsOccupied}
        onSaveAction={handleSaveAction}
      />
    ),
    reports:
      unit && projectId && unitId ? (
        <ReportsTabContent
          unitName={unit.name || unit.id}
          inspections={inspections}
          onSaveAction={handleSaveAction}
          onSaveInspection={handleSaveInspection}
          onIgnoreActions={handleIgnoreActionItems}
          onReinspectAction={handleReInspectionAction}
          reviewInspectionActions={actions.filter(
            (action) =>
              action.title === actionTitles.reviewInspectionReport &&
              action.status === 'active'
          )}
        />
      ) : null,
    files: <FilesTabContent unit={unit} onUpdateUnit={handleUpdateUnit} />,
  };

  const the3DAppDataForUnit: string = the3dAppData[unitId || ''] || '';

  return (
    <Stack gap="16px" className="w-full min-w-[470px] p-24">
      <Stack gap="12px" className="w-full">
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
        >
          <Breadcrumbs paths={paths} />
          {userData?.isDev && isEditMode && (
            <Button variant="outlined" onClick={handleOpenUnitMixEditModal}>
              Edit UnitMix
            </Button>
          )}
        </Stack>

        {unit && <UnitOverview unit={unit} />}
      </Stack>

      <Stack
        direction="row"
        alignItems="flex-end"
        justifyContent="space-between"
      >
        <Tabs items={tabList} tabKey={tabKey} setTabKey={setTabKey} />

        <Stack direction="row" alignItems="center" gap="10px">
          {projectId === '321_e_69th_st' && the3DAppDataForUnit && (
            <Link target="_blank" to={the3DAppDataForUnit}>
              <ButtonBase className="leading-14 h-[30px] w-[107px] items-center justify-center gap-9 rounded-[4px] border !border-solid border-zinc-400 bg-neutral-700 text-xs font-medium tracking-tight text-stone-200/80">
                <AppIcon name="the3dapp" className="-mt-1" />
                3D scan
              </ButtonBase>
            </Link>
          )}
          {unit && unit.floorPlanPath && (
            <ButtonBase
              onClick={handleOpenFloorPlanModal}
              className="leading-14 h-[30px] w-[107px] items-center justify-center gap-9 rounded-[4px] border !border-solid border-zinc-400 bg-neutral-700 text-xs font-medium tracking-tight text-stone-200/80"
            >
              <AppIcon name="floorplan" />
              Floor Plan
            </ButtonBase>
          )}
        </Stack>
      </Stack>

      <Stack direction="row" gap="36px">
        <Stack className="max-h-[calc(100vh-317px)]">
          {tabContent[tabKey]}
        </Stack>

        <Stack
          direction="row"
          gap="24px"
          className="relative h-[calc(100vh-317px)] flex-1 overflow-hidden rounded-[10px]"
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
          {unit && project && selectedActionId ? (
            <UnitModalContent
              projectName={project.name}
              unitName={unit.name || unit.id}
              actionId={selectedActionId}
              onChangeModalOpen={handleChangeModal}
              onSaveAction={handleSaveAction}
              onSaveInspection={handleSaveInspection}
              onIgnoreActions={handleIgnoreActionItems}
              onReinspectionAction={handleReInspectionAction}
              onNewInspectionAction={handleClickNewInspection}
              onNewMakeReadyAction={handleMakeReadyRequiredEvent}
              onSetNewTenant={handleMarkAsOccupied}
            />
          ) : null}
        </Box>
      </Modal>

      <Modal open={isFloorPlanModalOpen} onClose={handleCloseFloorPlanModal}>
        <Box
          component="div"
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-[10px] border border-stone-200 border-opacity-[0.15] bg-[#0A0E15] p-20 shadow outline-none"
        >
          {unit && unit.floorPlanPath && (
            <FloorPlanView floorPlanPath={unit.floorPlanPath} />
          )}
        </Box>
      </Modal>

      {unit && (
        <UnitMixEditModal
          isModalOpen={isUnitMixModalOpen}
          onClose={handleCloseUnitMixEditModal}
          unit={unit}
        />
      )}
    </Stack>
  );
}
