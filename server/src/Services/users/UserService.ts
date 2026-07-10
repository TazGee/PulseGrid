import { IUserService } from "../../Domain/services/users/IUserService";
import { IUserRepository } from "../../Domain/repositories/users/IUserRepository";
import { UserDto } from "../../Domain/DTOs/users/UserDto";
import { PublicUserProfileDto } from "../../Domain/DTOs/users/PublicUserProfileDto";
import { UserRole } from "../../Domain/enums/UserRole";
import { UpdateUserDto } from "../../Domain/DTOs/users/UpdateUserDto";

export class UserService implements IUserService {
  public constructor(private readonly userRepo: IUserRepository) {}

  async getAll(): Promise<UserDto[]> {
    const users = await this.userRepo.findAll();

    return users.map(
      (u) =>
        new UserDto(
          u.id,
          u.username,
          u.name,
          u.email,
          u.role,
          u.profilePicture,
          u.isActive,
        ),
    );
  }

  async getById(id: number): Promise<UserDto> {
    const u = await this.userRepo.findById(id);

    if (u.id === 0) {
      return new UserDto();
    }

    return new UserDto(
      u.id,
      u.username,
      u.name,
      u.email,
      u.role,
      u.profilePicture,
      u.isActive,
    );
  }

  async getPublicProfile(id: number): Promise<PublicUserProfileDto> {
    const u = await this.userRepo.findById(id);

    if (u.id === 0 || u.isActive === 0) {
      return new PublicUserProfileDto();
    }

    return new PublicUserProfileDto(
      u.id,
      u.username,
      u.name,
      u.profilePicture,
    );
  }

  async updateRole(id: number, role: UserRole): Promise<boolean> {
    const existing = await this.userRepo.findById(id);

    if (existing.id === 0) {
      return false;
    }

    return this.userRepo.updateRole(id, role);
  }

  async updateProfile(id: number, dto: UpdateUserDto): Promise<boolean> {
    const existing = await this.userRepo.findById(id);
    const existingUsername = await this.userRepo.findByUsername(dto.username);
    const existingEmail = await this.userRepo.findByEmail(dto.email);

    if (existing.id === 0) {
      return false;
    }

    if (existingUsername.id !== 0 && existingUsername.id !== id) {
      return false;
    }

    if (existingEmail.id !== 0 && existingEmail.id !== id) {
      return false;
    }

    existing.username = dto.username.trim();
    existing.name = dto.name.trim();
    existing.email = dto.email.trim().toLowerCase();
    existing.profilePicture = typeof dto.profilePicture === "string" && dto.profilePicture.trim().length > 0
                              ? dto.profilePicture.trim()
                              : null;

    return this.userRepo.update(existing);
  }

  async deactivate(id: number): Promise<boolean> {
    return this.userRepo.deactivate(id);
  }
}