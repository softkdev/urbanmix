import {
  saveUserImp,
  getUserDataByIdImp,
} from '@/shared/data/firebase/firebase';

export async function saveUser(userToSave: UserData): Promise<string> {
  return saveUserImp(userToSave);
}

export const getUserDataById = async (
  userId: string
): Promise<UserData | null> => {
  return getUserDataByIdImp(userId);
};
