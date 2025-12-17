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
  GoogleAuthProvider,
  signInWithPopup,
} from 'firebase/auth';
// import LogRocket from 'logrocket';
import LogRocket from 'logrocket';
import { getAllTeams, getUserDataById, saveUser } from '../data/data_connector';

export type ImpersonatedTeamOptionType = {
  label: string;
  value: 'all' | string[];
};
export const defaultImpersonatedTeamOption: ImpersonatedTeamOptionType = {
  label: 'All projects',
  value: 'all',
};

export interface AuthProviderProps {
  children: ReactNode | null;
}

export interface AuthContextModel {
  isLoading: boolean;
  isEditMode: boolean;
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
  signInWithGoogle: () => Promise<UserCredential>;
  allowedProjectIds: string[] | 'all';
  teamOptions: ImpersonatedTeamOptionType[];
  selectedOption: ImpersonatedTeamOptionType;
  setSelectedOption: (value: ImpersonatedTeamOptionType) => void;
  setIsEditMode: (mode: boolean) => void;
}

export const AuthContext = createContext<AuthContextModel>(
  {} as AuthContextModel
);

export function useAuth(): AuthContextModel {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isEditMode, setIsEditMode] = useState<boolean>(false);
  const auth = getAuth();
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [allowedProjectIds, setAllowedProjectIds] = useState<string[] | 'all'>(
    []
  );
  const [teamOptions, setTeamOptions] = useState<ImpersonatedTeamOptionType[]>([
    defaultImpersonatedTeamOption,
  ]);
  const [selectedOption, setSelectedOption] =
    useState<ImpersonatedTeamOptionType>(defaultImpersonatedTeamOption);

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

      let userCredential: UserCredential;

      if (signUpUserData.authProvider === 'google') {
        const authProvider = new GoogleAuthProvider();
        userCredential = await signInWithPopup(auth, authProvider);
        signUpUserData.email = userCredential.user.email || undefined;
        signUpUserData.fullName = userCredential.user.displayName || undefined;
      } else {
        userCredential = await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );
      }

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

  const signInWithGoogle = useCallback(async (): Promise<UserCredential> => {
    setIsLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const userCredential = await signInWithPopup(auth, provider);
      let currentUser = await getUserDataById(userCredential.user.uid);
      if (!currentUser) {
        currentUser = {
          id: userCredential.user.uid,
          authProvider: 'google',
          fullName: userCredential.user.displayName || '',
          email: userCredential.user.email || '',
          profileImageUrl: '',
          role: '',
          isDev: false,
        };
        await saveUser(currentUser);
      }
      setUserData(currentUser);
      LogRocket.identify(currentUser.id, {
        name: currentUser?.fullName || '',
        email: currentUser?.email || '',
        isDev: `${currentUser?.isDev}`,
      });
      return userCredential;
    } finally {
      setIsLoading(false);
    }
  }, [auth]);

  useEffect(() => {
    // Bypass auth in demo mode
    const BYPASS_AUTH = import.meta.env.VITE_BYPASS_AUTH === 'true';
    const USE_MOCK_DATA = import.meta.env.VITE_USE_MOCK_DATA === 'true';
    
    if (BYPASS_AUTH) {
      // Set mock user data for demo
      const mockUserData: UserData = {
        id: 'demo-user-id',
        email: 'demo@urbanmix.com',
        fullName: 'Demo User',
        profileImageUrl: '',
        role: 'admin',
        isDev: true,
        authProvider: 'email',
      };
      setUserData(mockUserData);
      setAllowedProjectIds('all');
      // Set a mock user object to avoid undefined state
      setUser({} as User);
      return;
    }

    return onAuthStateChanged(auth, async (loggedUser: User | null) => {
      setUser(loggedUser);

      if (loggedUser) {
        setIsLoading(true);
        try {
          let userLoadedData = await getUserDataById(loggedUser.uid);
          
          // If using mock data and user data is null, create mock user
          if (USE_MOCK_DATA && !userLoadedData) {
            userLoadedData = {
              id: loggedUser.uid,
              email: loggedUser.email || 'demo@urbanmix.com',
              fullName: loggedUser.displayName || 'Demo User',
              profileImageUrl: loggedUser.photoURL || '',
              role: 'admin',
              isDev: true,
              authProvider: 'email',
            };
            await saveUser(userLoadedData);
          }
          
          setUserData(userLoadedData);
        } catch (error) {
          console.error('Error loading user data:', error);
          // In mock mode, create a default user
          if (USE_MOCK_DATA) {
            const mockUserData: UserData = {
              id: loggedUser.uid,
              email: loggedUser.email || 'demo@urbanmix.com',
              fullName: loggedUser.displayName || 'Demo User',
              profileImageUrl: loggedUser.photoURL || '',
              role: 'admin',
              isDev: true,
              authProvider: 'email',
            };
            setUserData(mockUserData);
          }
        } finally {
          setIsLoading(false);
        }
      } else {
        setUserData(null);
      }
    });
  }, [auth]);

  useEffect(() => {
    if (!userData) {
      return;
    }

    getAllTeams().then((value) => {
      if (value === null) {
        return;
      }

      const tempTeamOptions = userData.isDev
        ? [
            defaultImpersonatedTeamOption,
            ...value.map((item) => ({
              label: item.name,
              value: item.projectIds,
            })),
          ]
        : [
            ...value
              .filter((item) =>
                item.users.find((i) => i.email === userData.email)
              )
              .map((item) => ({
                label: item.name,
                value: item.projectIds,
              })),
          ];

      setTeamOptions(tempTeamOptions);

      if (tempTeamOptions.length === 0) {
        setSelectedOption(defaultImpersonatedTeamOption);
      } else {
        setSelectedOption(tempTeamOptions[0]);
      }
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
      if (!userData || !userData.email) {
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
        team.users.map((item) => item.email).includes(userData.email)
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
      isEditMode,
      auth,
      user,
      userData,
      signIn,
      signUp,
      resetPassword,
      signOut,
      signInWithGoogle,
      allowedProjectIds,
      teamOptions,
      selectedOption,
      setSelectedOption,
      setIsEditMode,
    }),
    [
      isLoading,
      isEditMode,
      auth,
      user,
      userData,
      signIn,
      signUp,
      resetPassword,
      signOut,
      signInWithGoogle,
      allowedProjectIds,
      teamOptions,
      selectedOption,
      setIsEditMode,
    ]
  );

  return <AuthContext.Provider value={values}>{children}</AuthContext.Provider>;
}
