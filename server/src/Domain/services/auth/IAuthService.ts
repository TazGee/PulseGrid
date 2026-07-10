import { AuthUserDto } from "../../DTOs/auth/AuthUserDto";

export interface IAuthService {
  login(username: string, password: string): Promise<AuthUserDto>;

  register(
    username: string,
    name: string,
    email: string,
    password: string,
    profilePicture?: string | null,
  ): Promise<AuthUserDto>;
}