import React, { createContext, useEffect, useState, useCallback } from 'react';

import { doc, setDoc, getDoc, getFirestore } from 'firebase/firestore';
import { ApartmentData } from '@/shared/data/firebase/fakeApartmentData';
import { reportAppError } from '@/shared/monitoring';

import '@/shared/data/firebase/firebase';
import {
  LeaseLifecycle,
  NoticeSubState,
  InspectSubState,
  TurnoverSubState,
  LeaseSubState,
} from '@/shared/enums';

export type ChecklistState = {
  expandedStatus: LeaseLifecycle[];
  subMenu?: NoticeSubState | InspectSubState | TurnoverSubState | LeaseSubState;
  unitId?: string;
};

const initialChecklistState: ChecklistState = {
  expandedStatus: [],
};

export const AppContextProvider = createContext({
  apartmentData: [] as ApartmentData[],
  setApartmentData: (() => {}) as React.Dispatch<
    React.SetStateAction<ApartmentData[]>
  >,
  updateApartmentsDB: (() => {}) as (newData: ApartmentData[]) => void,
  inspectMode: LeaseLifecycle.DONE as LeaseLifecycle | undefined,
  setInspectMode: (() => {}) as React.Dispatch<
    React.SetStateAction<LeaseLifecycle | undefined>
  >,
  checklist: {
    state: initialChecklistState,
    clickChecklistMenu: (_menu: LeaseLifecycle) => {},
    clickChecklistSubMenu: (
      _subMenu:
        | NoticeSubState
        | InspectSubState
        | TurnoverSubState
        | LeaseSubState
    ) => {},
    clickChecklistUnit: (_unitId: string) => {},
  },
  selectionApartment: [] as string[],
  setSelectionApartment: (() => {}) as React.Dispatch<
    React.SetStateAction<string[]>
  >,
});

export const AppContext = () => {
  const [apartmentData, setApartmentData] = useState<ApartmentData[]>([]);
  const [inspectMode, setInspectMode] = useState<LeaseLifecycle | undefined>(
    LeaseLifecycle.DONE
  );
  const [selectionApartment, setSelectionApartment] = useState<string[]>([]);
  const [checklistState, setChecklistState] = useState<ChecklistState>(
    initialChecklistState
  );

  useEffect(() => {
    const docRef = doc(getFirestore(), 'data', 'building1');

    getDoc(docRef)
      .then((docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          if (data) {
            setApartmentData(data.data as ApartmentData[]);
          }
        }
      })
      .catch((err) => {
        reportAppError(err as Error);
      });
    return () => {};
  }, []);

  const updateApartmentsDB = async (newData: ApartmentData[]) => {
    const docRef = doc(getFirestore(), 'data', 'building1');

    const dataToUpdate = newData.map((apartment) => {
      return { name: apartment.name, state: apartment.state || 0 };
    });
    await setDoc(docRef, { data: dataToUpdate });
  };

  const handleClickChecklistMenu = useCallback((menu: LeaseLifecycle) => {
    setChecklistState((prev) => {
      const exists = prev.expandedStatus.find((item) => item === menu);

      if (exists) {
        return {
          expandedStatus: prev.expandedStatus.filter((item) => item !== menu),
          subMenu: undefined,
          unitId: undefined,
        };
      }

      return {
        expandedStatus: [...prev.expandedStatus, menu],
        subMenu: undefined,
        unitId: undefined,
      };
    });
  }, []);

  const handleClickChecklistSubMenu = useCallback(
    (
      subMenu:
        | NoticeSubState
        | InspectSubState
        | TurnoverSubState
        | LeaseSubState
    ) => {
      setChecklistState((prev) => ({
        ...prev,
        subMenu,
        unitId: undefined,
      }));
    },
    []
  );

  const handleClickChecklistUnit = useCallback((unitId: string) => {
    setChecklistState((prev) => ({
      ...prev,
      unitId,
    }));
  }, []);

  return {
    value: {
      apartmentData,
      setApartmentData,
      updateApartmentsDB,
      inspectMode,
      setInspectMode,
      selectionApartment,
      setSelectionApartment,
      checklist: {
        state: checklistState,
        clickChecklistMenu: handleClickChecklistMenu,
        clickChecklistSubMenu: handleClickChecklistSubMenu,
        clickChecklistUnit: handleClickChecklistUnit,
      },
    },
  };
};
