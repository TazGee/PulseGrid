import type { UserRole } from "../../enums/UserRole";

export type UserDto = {
  id: number;
  username: string;
  name: string;
  email: string;
  role: UserRole;
  profilePicture: string | null;
  isActive: number;
};