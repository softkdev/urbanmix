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
import { getAllTeams, getUserDataById, saveUser } from '../data/data_connector';

export type OptionType = {
  label: string;
  value: 'all' | string[];
};
export const allOption: OptionType = {
  label: 'All projects',
  value: 'all',
};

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
  allowedProjectIds: string[] | 'all';
  teamOptions: OptionType[];
  selectedOption: OptionType;
  setSelectedOption: (value: OptionType) => void;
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
  const [allowedProjectIds, setAllowedProjectIds] = useState<string[] | 'all'>(
    []
  );
  const [teamOptions, setTeamOptions] = useState<OptionType[]>([allOption]);
  const [selectedOption, setSelectedOption] = useState<OptionType>(allOption);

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
      setUserData(fetchedUserData);
      LogRocket.identify(userCredential.user.uid, {
        name: fetchedUserData?.fullName || '',
        email: fetchedUserData?.email || '',
        // isAdmin: `${userData?.isAdmin}`,
        isDev: `${fetchedUserData?.isDev}`,
      });
      setIsLoading(false);
      return userCredential;
    },
    [auth]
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

  useEffect(() => {
    if (!userData || !userData.isDev) {
      return;
    }

    getAllTeams().then((value) => {
      if (value === null) {
        return;
      }

      setTeamOptions([
        allOption,
        ...value.map((item) => ({
          label: item.name,
          value: item.projectIds,
        })),
      ]);

      setSelectedOption(allOption);
    });
  }, [userData]);

  useEffect(() => {
    if (!userData || !userData.isDev) {
      return;
    }

    setAllowedProjectIds(selectedOption.value);
  }, [selectedOption.value, setAllowedProjectIds, userData]);

  useEffect(() => {
    (async () => {
      if (!user || !user.email) {
        return;
      }

      if (userData && userData.isDev) {
        return;
      }

      const teams = await getAllTeams();

      if (!teams) {
        return;
      }

      const tempProjectIds: Record<string, boolean> = {};

      const involvedTeams = teams.filter((team) =>
        team.users.map((item) => item.email).includes(user.email!)
      );

      involvedTeams.forEach((team) => {
        const projectIds = [...team.projectIds];

        projectIds.forEach((id) => {
          tempProjectIds[id] = true;
        });
      });

      setAllowedProjectIds(Object.keys(tempProjectIds));
    })();
  }, [user, userData]);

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
      allowedProjectIds,
      teamOptions,
      selectedOption,
      setSelectedOption,
    }),
    [
      isLoading,
      auth,
      user,
      userData,
      signIn,
      signUp,
      resetPassword,
      signOut,
      allowedProjectIds,
      teamOptions,
      selectedOption,
    ]
  );

  return <AuthContext.Provider value={values}>{children}</AuthContext.Provider>;
}
