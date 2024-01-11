import React, { createContext, useEffect, useState } from 'react';

import { doc, setDoc, getDoc, getFirestore } from 'firebase/firestore';
import { ApartmentData } from '@/shared/data/firebase/fakeApartmentData';
import { reportAppError } from '@/shared/monitoring';

import '@/shared/data/firebase/firebase';
import { LeaseLifecycle } from '../enums';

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

  const docRef = doc(getFirestore(), 'data', 'building1');
  useEffect(() => {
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateApartmentsDB = async (newData: ApartmentData[]) => {
    const dataToUpdate = newData.map((apartment) => {
      return { name: apartment.name, state: apartment.state || 0 };
    });
    await setDoc(docRef, { data: dataToUpdate });
  };

  return {
    value: {
      apartmentData,
      setApartmentData,
      updateApartmentsDB,
      inspectMode,
      setInspectMode,
      selectionApartment,
      setSelectionApartment,
    },
  };
};
