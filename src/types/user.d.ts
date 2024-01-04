type UserData = {
  id: string;
  fullName: string;
  email: string;
  profileImageUrl: string;
  role: keyof typeof Role;
  isDev: boolean;
};
