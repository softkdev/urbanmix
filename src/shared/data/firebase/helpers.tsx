import dayjs from 'dayjs';
import {
  FirestoreDataConverter,
  WithFieldValue,
  DocumentData,
  QueryDocumentSnapshot,
  getFirestore,
  collection,
  doc,
  getDocs,
  Query,
  getDoc,
  DocumentReference,
  setDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
} from 'firebase/firestore';
import { reportAppError } from '@/shared/monitoring';

const converter = function converter<T>(): FirestoreDataConverter<T> {
  return {
    toFirestore: (data: WithFieldValue<T>): DocumentData => {
      return data as DocumentData;
    },
    fromFirestore: (snap: QueryDocumentSnapshot) => {
      return { ...snap.data(), id: snap.id } as T;
    },
  };
};

// helpers
export function getFirebaseCollectionRef<T>(collectionPath: string) {
  return collection(getFirestore(), collectionPath).withConverter(
    converter<T>()
  );
}

export function getFirebaseDocumentRef<T>(docPath: string) {
  return doc(getFirestore(), docPath).withConverter(converter<T>());
}

export async function getFirebaseDocuments<T>(
  query: Query<T>
): Promise<({ id: string } & T)[] | T[]> {
  try {
    const docsSnap = await getDocs(query);
    return docsSnap.docs.map((docSnap: QueryDocumentSnapshot<T>) => ({
      id: docSnap.id,
      ...docSnap.data(),
    }));
  } catch (error) {
    reportAppError(error as Error, 'Error getting documents');
    return [];
  }
}

export async function getFirebaseDocument<T>(
  docRef: DocumentReference<T>
): Promise<({ id: string } & T) | T | null> {
  try {
    const docSnap = await getDoc(docRef);
    return docSnap.exists()
      ? {
          id: docSnap.id,
          ...docSnap.data(),
        }
      : null;
  } catch (error) {
    reportAppError(error as Error, 'Error getting document');
    return null;
  }
}

// FUCK TYPESCRIPT
export function replaceUndefinedWithNull<T>(obj: T): {
  [K in keyof T]: T[K] | null;
} {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-explicit-any
  return Object.keys(obj as any).reduce(
    (acc, key) => {
      const k = key as keyof T;
      acc[k] = obj[k] === undefined ? null : obj[k];
      return acc;
    },
    {} as { [K in keyof T]: T[K] | null }
  );
}

export async function setFirebaseDocument<T>(
  docRef: DocumentReference<T>,
  data: T
) {
  try {
    const cleanData = replaceUndefinedWithNull(data);
    // @ts-ignore
    await setDoc(docRef, cleanData);
    return docRef.id;
  } catch (err) {
    reportAppError(err as Error, 'Error saving document');
    return null;
  }
}

export async function updateFirebaseDocument(
  docRef: DocumentReference,
  data: unknown
) {
  try {
    const cleanData = replaceUndefinedWithNull(data);
    // @ts-ignore
    await updateDoc(docRef, cleanData);
    return docRef.id;
  } catch (err) {
    reportAppError(err as Error, 'Error updating document');
    return null;
  }
}

export async function batchSetFirebaseDocuments<T>(
  items: { docRef: DocumentReference<T>; data: T }[]
) {
  try {
    const batch = writeBatch(getFirestore());

    items.forEach(({ docRef, data }) => {
      const cleanData = replaceUndefinedWithNull(data);
      // @ts-ignore
      batch.set(docRef, cleanData);
    });

    await batch.commit();

    return true;
  } catch (err) {
    reportAppError(err as Error, 'Error saving document');
    return false;
  }
}

export async function deleteFirebaseDocument<T>(
  docRef: DocumentReference<T>
): Promise<boolean> {
  try {
    await deleteDoc(docRef);
    return true;
  } catch (err) {
    reportAppError(err as Error, 'Error deleting document');
    return false;
  }
}

export const generateDateTimeString = () => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
  const currentDateTimeString = dayjs().format('YYYY-MM-DD-HH-mm');
  let guid = '';
  // eslint-disable-next-line no-plusplus
  for (let i = 0; i < 8; i++) {
    guid += `${Math.floor(Math.random() * 10)}`;
  }

  return `${currentDateTimeString}-${guid}`;
};
