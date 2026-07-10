export type UserRole = "visitor" | "gamer" | "admin";

export type AuthUser = {
  id: number;
  username: string;
  name: string;
  email: string;
  role: UserRole;
  profilePicture?: string | null;
};