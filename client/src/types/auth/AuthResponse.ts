import type { AuthUser } from "./AuthUser";

export type AuthResponseData = {
  token: string;
  user: AuthUser;
};

export type AuthResponse = {
  success: boolean;
  message: string;
  data?: AuthResponseData;
};