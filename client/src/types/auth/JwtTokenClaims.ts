import type { UserRole } from "./AuthUser";

export type JwtTokenClaims = {
  id: number;
  username: string;
  name: string;
  email: string;
  role: UserRole;
  profilePicture?: string | null;
  exp?: number;
};