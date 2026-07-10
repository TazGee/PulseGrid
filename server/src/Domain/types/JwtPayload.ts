import { UserRole } from "../enums/UserRole";
export type JwtPayload = {
  id: number;
  username: string;
  name: string;
  email: string;
  role: UserRole;
};