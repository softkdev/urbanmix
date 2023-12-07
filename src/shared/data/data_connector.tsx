export async function saveUser(userToSave: UserData)
  : Promise<string> {
  return saveUserImp(userToSave);
}
