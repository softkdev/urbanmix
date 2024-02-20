import {
  ReactNode,
  useEffect,
  useState,
  useContext,
  createContext,
  useMemo,
  useCallback,
} from 'react';
import {
  Auth,
  UserCredential,
  User,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  getAuth,
  onAuthStateChanged,
  signOut as signOutFirebase,
} from 'firebase/auth';
// import LogRocket from 'logrocket';
import LogRocket from 'logrocket';
import { getUserDataById, saveUser } from '../data/data_connectorV2';

export interface AuthProviderProps {
  children: ReactNode | null;
}

export interface AuthContextModel {
  isLoading: boolean;
  auth: Auth;
  user: User | null | undefined;
  userData: UserData | null;
  signIn: (email: string, password: string) => Promise<UserCredential>;
  signUp: (
    email: string,
    password: string,
    data: Partial<UserData>
  ) => Promise<UserCredential>;
  resetPassword: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextModel>(
  {} as AuthContextModel
);

export function useAuth(): AuthContextModel {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const auth = getAuth();
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [userData, setUserData] = useState<UserData | null>(null);

  const signIn = useCallback(
    async (email: string, password: string): Promise<UserCredential> => {
      setIsLoading(true);
      setUser(undefined);
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );
      const fetchedUserData = await getUserDataById(userCredential.user.uid);
      setUserData(userData);
      LogRocket.identify(userCredential.user.uid, {
        name: fetchedUserData?.fullName || '',
        email: fetchedUserData?.email || '',
        // isAdmin: `${userData?.isAdmin}`,
        isDev: `${fetchedUserData?.isDev}`,
      });
      setIsLoading(false);
      return userCredential;
    },
    [auth, userData]
  );

  const signUp = useCallback(
    async (
      email: string,
      password: string,
      signUpUserData: Partial<UserData>
    ): Promise<UserCredential> => {
      setIsLoading(true);
      setUser(undefined);

      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      await saveUser({
        ...signUpUserData,
        id: userCredential.user.uid,
      } as UserData);
      setUserData({
        ...signUpUserData,
        id: userCredential.user.uid,
      } as UserData);
      setIsLoading(false);
      return userCredential;
    },
    [auth]
  );

  const resetPassword = useCallback(
    (email: string): Promise<void> => {
      return sendPasswordResetEmail(auth, email);
    },
    [auth]
  );

  const signOut = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    await signOutFirebase(auth);
    setIsLoading(false);
  }, [auth]);

  useEffect(() => {
    return onAuthStateChanged(auth, async (loggedUser: User | null) => {
      setUser(loggedUser);

      if (loggedUser) {
        if (!userData) {
          setIsLoading(true);
          const userLoadedData = await getUserDataById(loggedUser.uid);
          setUserData(userLoadedData);
          // LogRocket.identify(loggedUser.uid, {
          //   name: `${userData?.fullName}`,
          //   email: `${userData?.email}`,
          //
          //   isAdmin: `${userData?.isAdmin}`,
          //   isDev: `${userData?.isDev}`,
          // });
          setIsLoading(false);
        }
      } else {
        setUserData(null);
      }
    });
  }, [auth, userData]);

  const values = useMemo(
    () => ({
      isLoading,
      auth,
      user,
      userData,
      signIn,
      signUp,
      resetPassword,
      signOut,
    }),
    [isLoading, auth, user, userData, signIn, signUp, resetPassword, signOut]
  );

  return <AuthContext.Provider value={values}>{children}</AuthContext.Provider>;
}
