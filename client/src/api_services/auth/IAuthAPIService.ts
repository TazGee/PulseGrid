import type { AuthResponse } from "../../types/auth/AuthResponse";

export interface IAuthAPIService {
  login(username: string, password: string): Promise<AuthResponse>;

  register(
    username: string,
    name: string,
    email: string,
    password: string,
    profilePicture?: string | null,
  ): Promise<AuthResponse>;
}