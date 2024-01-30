// import { useEffect, useCallback, useState, useMemo, Suspense } from 'react';
// import { Link, useParams } from 'react-router-dom';
// import { Button } from '@mui/material';

// import AccordionLeaseLifecycleBar, {
//   SubMenuType,
// } from '@/components/LeaseLifecycleBar/AccordionLeaseLifecycleBar';
// import { rowsByMenu } from '@/components/LeaseLifecycleBar/LeaseLifecycleTable/mockData';

// import { useUIContext, useLoading } from '@/shared/context/UIContextProvider';
// import { useAlert } from '@/contexts/Alert/AlertContext';

// import BuildingModel from '@/components/BuildingModel/BuildingModel';
// import { Loader } from '@/components/Loader/Loader';

// import { Project } from '@/shared/interfaces/Project';
// import { getProjectById, saveProject } from '@/shared/data/data_connector';

// import {
//   LeaseLifecycle,
//   NoticeSubState,
//   InspectSubState,
//   TurnoverSubState,
//   LeaseSubState,
// } from '@/shared/enums';
// import {
//   LeaseLifecycleBarConfig,
//   bathroomsColumn,
//   bedroomsColumn,
//   leaseEndColumn,
//   rentColumn,
//   sqftColumn,
//   statusColumn,
//   unitIdColumn,
//   firstNoticeColumn,
//   acceptedColumn,
//   brokerColumn,
//   dateSetColumn,
//   dateColumn,
//   inColumn,
//   rejectedColumn,
//   nameColumn,
//   noColumn,
//   outColumn,
//   secondNoticeColumn,
//   teamColumn,
//   totalColumn,
//   yesColumn,
//   RowDataType,
// } from '@/components/LeaseLifecycleBar/config';
// import { useAuth } from '@/shared/context/AuthProvider';

// export const config: LeaseLifecycleBarConfig = {
//   columns: [
//     unitIdColumn,
//     bedroomsColumn,
//     bathroomsColumn,
//     sqftColumn,
//     leaseEndColumn,
//     rentColumn,
//     statusColumn,
//   ],
//   actionColumnIds: [statusColumn.id],
//   tableMode: 'standard',
//   steps: [
//     {
//       id: LeaseLifecycle.NOTICE,
//       subSteps: [
//         {
//           id: NoticeSubState.SendRenewalOffer,
//           columns: [
//             unitIdColumn,
//             firstNoticeColumn,
//             secondNoticeColumn,
//             acceptedColumn,
//             rejectedColumn,
//           ],
//           actionColumnIds: [acceptedColumn.id, rejectedColumn.id],
//           tableMode: 'standard',
//         },
//         {
//           id: NoticeSubState.ScheduleMoveOut,
//           columns: [unitIdColumn, dateSetColumn, yesColumn, noColumn],
//           actionColumnIds: [yesColumn.id, noColumn.id],
//           tableMode: 'standard',
//         },
//       ],
//     },
//     {
//       id: LeaseLifecycle.INSPECT,
//       subSteps: [
//         {
//           id: InspectSubState.ScheduleInspection,
//           columns: [unitIdColumn, dateSetColumn, yesColumn, noColumn],
//           actionColumnIds: [yesColumn.id, noColumn.id],
//           tableMode: 'standard',
//         },
//         {
//           id: InspectSubState.ConditionReport,
//           columns: [unitIdColumn, dateSetColumn, yesColumn, noColumn],
//           actionColumnIds: [yesColumn.id, noColumn.id],
//           tableMode: 'standard',
//         },
//         {
//           id: InspectSubState.AssignGC,
//           columns: [unitIdColumn, nameColumn, inColumn, outColumn],
//           actionColumnIds: [inColumn.id, outColumn.id],
//           tableMode: 'standard',
//         },
//         {
//           id: InspectSubState.ScheduleTurnoverStart,
//           columns: [unitIdColumn, dateSetColumn, yesColumn, noColumn],
//           actionColumnIds: [yesColumn.id, noColumn.id],
//           tableMode: 'standard',
//         },
//       ],
//     },
//     {
//       id: LeaseLifecycle.TURNOVER,
//       subSteps: [
//         {
//           id: TurnoverSubState.Start,
//           columns: [unitIdColumn, dateColumn, teamColumn, yesColumn, noColumn],
//           actionColumnIds: [yesColumn.id, noColumn.id],
//           tableMode: 'standard',
//         },
//         {
//           id: TurnoverSubState.Complete,
//           columns: [unitIdColumn, dateColumn, teamColumn, yesColumn, noColumn],
//           actionColumnIds: [yesColumn.id, noColumn.id],
//           tableMode: 'standard',
//         },
//         {
//           id: TurnoverSubState.Pay,
//           columns: [unitIdColumn, dateColumn, totalColumn, yesColumn, noColumn],
//           actionColumnIds: [yesColumn.id, noColumn.id],
//           tableMode: 'standard',
//         },
//         {
//           id: TurnoverSubState.CompleteSignOff,
//           columns: [unitIdColumn, dateSetColumn, yesColumn, noColumn],
//           actionColumnIds: [yesColumn.id, noColumn.id],
//           tableMode: 'standard',
//         },
//       ],
//     },
//     {
//       id: LeaseLifecycle.LEASE,
//       subSteps: [
//         {
//           id: LeaseSubState.Publish,
//           columns: [
//             unitIdColumn,
//             dateColumn,
//             brokerColumn,
//             yesColumn,
//             noColumn,
//           ],
//           actionColumnIds: [yesColumn.id, noColumn.id],
//           tableMode: 'standard',
//         },
//         {
//           id: LeaseSubState.Show,
//           columns: [
//             unitIdColumn,
//             dateColumn,
//             brokerColumn,
//             yesColumn,
//             noColumn,
//           ],
//           actionColumnIds: [yesColumn.id, noColumn.id],
//           tableMode: 'standard',
//         },
//         {
//           id: LeaseSubState.SignContract,
//           columns: [unitIdColumn, dateColumn, rentColumn, yesColumn, noColumn],
//           actionColumnIds: [yesColumn.id, noColumn.id],
//           tableMode: 'standard',
//         },
//         {
//           id: LeaseSubState.ScheduleMoveIn,
//           columns: [unitIdColumn, dateSetColumn, yesColumn, noColumn],
//           actionColumnIds: [yesColumn.id, noColumn.id],
//           tableMode: 'standard',
//         },
//       ],
//     },
//     {
//       id: LeaseLifecycle.DONE,
//       subSteps: [],
//     },
//   ],
// };

// const Building = () => {
//   const { projectId, buildingId } = useParams<{
//     projectId: string;
//     buildingId: string;
//   }>();
//   const { setLeaseLifecycle } = useUIContext();
//   const { createLoading } = useLoading();
//   const { showAlert } = useAlert();
//   const { userData } = useAuth();

//   const [project, setProject] = useState<Project | null>(null);
//   const [expandedStatus, setExpandedStatus] = useState<LeaseLifecycle[]>([]);
//   const [subMenu, setSubMenu] = useState<SubMenuType | null>(null);
//   const [selectedUnitIdsMap, setSelectedUnitIdsMap] = useState<
//     Record<string, boolean>
//   >({});

//   useEffect(() => {
//     if (projectId) {
//       const loader = createLoading();

//       loader.startLoading({ title: 'Loading Project from db...' });

//       getProjectById(projectId).then((value) => {
//         if (value && value.buildings.length > 0) {
//           setProject(value);
//         } else {
//           showAlert('Building not exists!', 'error');
//         }

//         loader.stopLoading();
//       });
//     } else {
//       showAlert(
//         'There is something wrong, please check your connectivity!',
//         'error'
//       );
//     }
//   }, [projectId, buildingId, showAlert, createLoading]);

//   const handleClickStatus = useCallback((status: LeaseLifecycle) => {
//     setSubMenu(null);
//     setExpandedStatus((prev) => {
//       const exists = prev.find((item) => item === status);

//       if (exists) {
//         return prev.filter((item) => item !== status);
//       }

//       return [...prev, status];
//     });
//   }, []);

//   const handleClickSubMenu = useCallback((subMenuInput: SubMenuType) => {
//     setSubMenu((prev) => (prev !== subMenuInput ? subMenuInput : null));
//   }, []);

//   const handleClickUnit = useCallback((unitId: string) => {
//     setSelectedUnitIdsMap((prev) => {
//       if (prev[unitId]) {
//         return {
//           ...prev,
//           [unitId]: false,
//         };
//       }

//       return {
//         ...prev,
//         [unitId]: true,
//       };
//     });
//   }, []);

//   const handleChangeUnitStatus = useCallback(
//     (unitId: string, newState: LeaseLifecycle) => {
//       if (!project) {
//         return;
//       }

//       const newProject: Project = {
//         ...project,
//         buildings: [
//           {
//             ...project.buildings[0],
//             units: project.buildings[0].units.map((unit) => {
//               if (unit.id === unitId) {
//                 return {
//                   ...unit,
//                   currentState: newState,
//                 };
//               }

//               return unit;
//             }),
//           },
//         ],
//       };

//       setProject(newProject);
//       saveProject(newProject);
//     },
//     [project]
//   );

//   useEffect(() => {
//     if (project && project.buildings.length > 0) {
//       Object.values(LeaseLifecycle).forEach((v) => {
//         rowsByMenu[v] = project.buildings[0].units
//           .filter((unit) => unit.currentState === v)
//           .map(
//             (unit) =>
//               ({
//                 key: unit.id || unit.name,
//                 [unitIdColumn.id]: unit.name || unit.id,
//                 [bedroomsColumn.id]: unit.numBedrooms,
//                 [bathroomsColumn.id]: unit.numBathrooms,
//                 [sqftColumn.id]: unit.sqft,
//                 [leaseEndColumn.id]: new Date(),
//                 [rentColumn.id]: 3200,
//                 [statusColumn.id]: Math.floor(Math.random() * 100),
//                 selected: selectedUnitIdsMap[unit.id],
//               }) as RowDataType
//           );
//       });

//       setLeaseLifecycle({
//         mode: 'component',
//         component: (
//           <AccordionLeaseLifecycleBar
//             config={config}
//             rowsByMenu={rowsByMenu}
//             expandedStatus={expandedStatus}
//             subMenu={subMenu}
//             onClickStatus={handleClickStatus}
//             onClickSubStatus={handleClickSubMenu}
//             onClickRow={handleClickUnit}
//           />
//         ),
//       });
//     }

//     return () => {
//       setLeaseLifecycle({ mode: 'standard' });
//     };
//   }, [
//     expandedStatus,
//     handleClickStatus,
//     handleClickSubMenu,
//     handleClickUnit,
//     project,
//     selectedUnitIdsMap,
//     setLeaseLifecycle,
//     subMenu,
//   ]);

//   const selectedUnitIds = useMemo(() => {
//     const tempIds: string[] = [];

//     Object.keys(selectedUnitIdsMap).forEach((key) => {
//       if (selectedUnitIdsMap[key]) {
//         tempIds.push(key);
//       }
//     });

//     return tempIds;
//   }, [selectedUnitIdsMap]);

//   return (
//     <div className="relative -mt-[80px] flex h-full w-full flex-col items-center justify-center border-red-500">
//       <div className=" absolute left-1/2 mt-[140px] flex h-full w-1/2 items-center justify-start">
//         <Suspense fallback={<Loader title="Rendering building..." center />}>
//           {project && project.buildings.length > 0 ? (
//             <BuildingModel
//               building={project?.buildings[0]}
//               expandedStatus={expandedStatus}
//               selectedUnitIds={selectedUnitIds}
//               onSelectUnit={handleClickUnit}
//               onChangeUnitStatus={handleChangeUnitStatus}
//             />
//           ) : null}
//         </Suspense>
//         {userData?.isDev && (
//           <Link to={`/projects/${projectId}/${buildingId}/model`}>
//             <Button variant="outlined" className="absolute right-4 top-0">
//               Edit Project
//             </Button>
//           </Link>
//         )}
//       </div>
//     </div>
//   );
// };

// export default Building;
