import { v4 as uuidv4 } from 'uuid';

import { ActionItem } from '@/shared/interfaces/Project';

export function createActionItem({
  projectId,
  buildingId,
  unitId,
  inspectionId,
  title,
  description,
  severtity,
  dueDate,
  startDate,
  reminderFrequency,
  status,
  category,
}: Omit<ActionItem, 'id' | 'createDate' | 'updateDate'>): ActionItem {
  const today = new Date();

  return {
    id: uuidv4(),
    projectId,
    buildingId,
    unitId,
    inspectionId,
    title,
    description,
    severtity,
    dueDate,
    startDate,
    updateDate: today,
    createDate: today,
    reminderFrequency,
    status,
    category,
  };
}

export function createUnitAction({
  projectId,
  buildingId,
  unitId,
  inspectionId,
  title,
  description,
  category,
}: Omit<
  ActionItem,
  | 'id'
  | 'severtity'
  | 'dueDate'
  | 'startDate'
  | 'createDate'
  | 'updateDate'
  | 'reminderFrequency'
  | 'status'
>): ActionItem {
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);

  return createActionItem({
    projectId,
    buildingId,
    unitId,
    inspectionId,
    title,
    description,
    severtity: 'regular',
    dueDate: tomorrow,
    startDate: today,
    reminderFrequency: 1,
    status: 'active',
    category,
  });
}
