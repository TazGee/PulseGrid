import type { UserDto } from "../../models/user/UserTypes";
import type { UserRole } from "../../enums/UserRole";
import type { UpdateUserDto } from "../../models/user/UpdateUserDto";
import type { AuthUser } from "../../types/auth/AuthUser";

export type ApiResponse<T> = {
  success: boolean;
  message: string;
  data?: T;
};

export type UpdateProfileResult = {
  token: string;
  user: AuthUser;
};

export interface IUsersAPIService {
  getAll(): Promise<ApiResponse<UserDto[]>>;
  getById(id: number): Promise<ApiResponse<UserDto>>;
  deactivate(id: number): Promise<ApiResponse<void>>;
  updateRole(id: number, role: UserRole): Promise<ApiResponse<void>>;

  updateProfile(
    token: string,
    data: UpdateUserDto,
  ): Promise<ApiResponse<UpdateProfileResult>>;
}