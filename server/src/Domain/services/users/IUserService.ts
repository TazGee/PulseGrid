import { UserDto } from "../../DTOs/users/UserDto";
import { PublicUserProfileDto } from "../../DTOs/users/PublicUserProfileDto";
import { UserRole } from "../../enums/UserRole";
import { UpdateUserDto } from "../../DTOs/users/UpdateUserDto";

export interface IUserService {
  getAll(): Promise<UserDto[]>;
  getById(id: number): Promise<UserDto>;
  getPublicProfile(id: number): Promise<PublicUserProfileDto>;

  updateProfile(
    id: number,
    dto: UpdateUserDto,
  ): Promise<boolean>;

  updateRole(id: number, role: UserRole): Promise<boolean>;
  deactivate(id: number): Promise<boolean>;
}