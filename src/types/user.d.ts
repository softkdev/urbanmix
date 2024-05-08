type UserData = {
  id: string;
  fullName: string;
  authProvider: 'email' | 'google';
  email: string;
  profileImageUrl: string;
  role: keyof typeof Role;
  isDev: boolean;
};
