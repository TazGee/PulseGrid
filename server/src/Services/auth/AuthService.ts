import bcrypt from "bcryptjs";
import { IAuthService } from "../../Domain/services/auth/IAuthService";
import { IUserRepository } from "../../Domain/repositories/users/IUserRepository";
import { AuthUserDto } from "../../Domain/DTOs/auth/AuthUserDto";
import { UserRole } from "../../Domain/enums/UserRole";
import { User } from "../../Domain/models/User";

export class AuthService implements IAuthService {
  private readonly saltRounds = parseInt(process.env.SALT_ROUNDS ?? "10", 10);

  public constructor(private readonly userRepo: IUserRepository) {}

  async login(username: string, password: string): Promise<AuthUserDto> {
    const normalizedUsername = username.trim();

    const user = await this.userRepo.findByUsername(normalizedUsername);

    if (user.id === 0 || user.isActive === 0) {
      return new AuthUserDto();
    }

    const match = await bcrypt
      .compare(password, user.passwordHash)
      .catch(() => false);

    if (!match) {
      return new AuthUserDto();
    }

    return new AuthUserDto(
      user.id,
      user.username,
      user.name,
      user.email,
      user.role,
      user.profilePicture,
    );
  }

  async register(
  username: string,
  name: string,
  email: string,
  password: string,
  profilePicture?: string | null,
  ): Promise<AuthUserDto> {
  const normalizedUsername = username.trim();
  const normalizedName = name.trim();
  const normalizedEmail = email.trim().toLowerCase();

  const normalizedProfilePicture =
    typeof profilePicture === "string" && profilePicture.trim().length > 0
      ? profilePicture.trim()
      : null;

  const byName = await this.userRepo.findByUsername(normalizedUsername);

  if (byName.id !== 0) {
    return new AuthUserDto();
  }

  const byEmail = await this.userRepo.findByEmail(normalizedEmail);

  if (byEmail.id !== 0) {
    return new AuthUserDto();
  }

  const hash = await bcrypt.hash(password, this.saltRounds).catch(() => "");

  if (!hash) {
    return new AuthUserDto();
  }

  const created = await this.userRepo.create(
    new User(
      0,
      normalizedUsername,
      normalizedName,
      normalizedEmail,
      UserRole.GAMER,
      hash,
      normalizedProfilePicture,
      1,
    ),
  );

  if (created.id === 0) {
    return new AuthUserDto();
  }

  return new AuthUserDto(
    created.id,
    created.username,
    created.name,
    created.email,
    created.role,
    created.profilePicture,
  );
}
}